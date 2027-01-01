"""Build an offline Natural Earth reference layer. Requires pyshp, shapely and requests."""
import shapefile,json,gzip,base64,math,requests
from pathlib import Path
from shapely.geometry import LineString
def get(name,link):
 p=Path('/tmp')/name
 if not p.exists():
  r=requests.get(link,timeout=120);r.raise_for_status();p.write_bytes(r.content)
 return p
def src(k):
 return shapefile.Reader(str(get(k+'.zip','https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_'+k+'.zip')))
def geo(k):
 return json.loads(get(k,'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_'+k+'.geojson').read_bytes())['features']
def xy(x,y):return [round(x*100),round(y*100)]
def line(coords,tol):
 pts=LineString(coords).simplify(tol,preserve_topology=False).coords
 if len(pts)<2:return []
 prev=None;a=[]
 for x,y in pts:
  if prev:
   n=math.ceil(max(abs(x-prev[0]),abs(y-prev[1]))/1.5)
   for i in range(1,n):a+=xy(prev[0]+(x-prev[0])*i/n,prev[1]+(y-prev[1])*i/n)
  a+=xy(x,y);prev=(x,y)
 return a
countries=[];regions=[];cities=[];national=[];internal=[]
for r in src('admin_0_countries').records():
 if r.LABEL_X is not None:countries.append([r.MIN_LABEL or 4,r.NAME,*xy(r.LABEL_X,r.LABEL_Y)])
for r in src('admin_1_states_provinces').records():
 if r.longitude is not None and r.latitude is not None and r.name:
  regions.append([r.min_label or 8,r.name_en or r.name,*xy(r.longitude,r.latitude)])
for r in geo('populated_places_simple'):
 p=r['properties'];cities.append([-p['pop_max'],p['name'],*xy(p['longitude'],p['latitude'])])
for r in geo('admin_0_boundary_lines_land'):
 g=r['geometry']
 for c in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):national.append(line(c,.055))
from shapely.ops import linemerge
network=[]
for s in src('admin_1_states_provinces_lines').iterShapes():
 for i,j in zip(s.parts,list(s.parts[1:])+[len(s.points)]):
  if j-i>1:
   network.append(LineString(s.points[i:j]))
for path in linemerge(network).geoms:
 if path.length>.04:
  a=line(path.coords,.085)
  if len(a)>2:internal.append(a)
data=[national,internal,sorted(countries),sorted(regions),sorted(cities)]
print(list(map(len,data)))
encoded=base64.b64encode(gzip.compress(json.dumps(data,separators=(',',':')).encode(),mtime=0)).decode()
print(len(encoded))
for old in Path('public').glob('atlas17_*.js'):old.unlink()
for i in range(0,len(encoded),90000):
 Path('public/atlas17_'+str(i//90000)+'.js').write_text('(window.atlas17=window.atlas17||[]).push("'+encoded[i:i+90000]+'");')
