"""Acquire a prepared Sentinel-2 pair or Landsat context and record provenance."""
import argparse,datetime as dt,json,csv,sys,subprocess
from pathlib import Path
from urllib.parse import urlparse
import numpy as np,requests,rasterio as rio
from rasterio.warp import transform
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from requests.adapters import HTTPAdapter
from urllib3.util import Retry
root=Path(__file__).resolve().parents[1]
session=requests.Session()
session.mount('https://',HTTPAdapter(max_retries=Retry(total=2,backoff_factor=.6,status_forcelist=[429,502,503,504])))
def search(x,y,start,end,source,cloud):
 q=dict(collections=source,datetime=f'{start}T00:00:00Z/{end}T23:59:59Z',bbox=f'{x-.001},{y-.001},{x+.001},{y+.001}',limit=100)
 r=session.get('https://earth-search.aws.element84.com/v1/search',params=q,timeout=40)
 r.raise_for_status()
 hits=[f for f in r.json()['features'] if f['properties'].get('eo:cloud_cover',101)<=cloud and f['collection']==source]
 return sorted(hits,key=lambda f:f['properties']['eo:cloud_cover'])
def window(url,tr):
 import tempfile,tifffile,io
 def read(start,end):
  with session.get(url,headers={'Range':f'bytes={start}-{end-1}'},timeout=45,stream=True) as res:
   if res.status_code!=206 or not res.headers.get('Content-Range','').startswith(f'bytes {start}-'):raise ValueError('Byte range unavailable')
   data=res.content
   if len(data)!=end-start:raise ValueError('Partial response')
   return data
 head=read(0,65536)
 with tifffile.TiffFile(io.BytesIO(head)) as tif,tempfile.NamedTemporaryFile(suffix='.tif') as local:
  t=tif.pages[0];w=t.tilewidth;h=t.tilelength
  if not w or not h:raise ValueError('Not a tiled image')
  ox,oy=t.tags[33922].value[3:5];res=t.tags[33550].value[0]
  x=round((tr.c-ox)/res);y=round((oy-tr.f)/res);n=round(5120/res)
  if min(x,y)<0 or x+n>t.imagewidth or y+n>t.imagelength:raise ValueError('Study site crosses tile edge')
  local.write(head)
  for row in range(y//h,(y+n-1)//h+1):
   base=row*((t.imagewidth+w-1)//w);i=base+x//w;j=base+(x+n-1)//w
   start=t.dataoffsets[i];end=t.dataoffsets[j]+t.databytecounts[j]
   if end-start>10000000 or end<=start:raise ValueError('Unsupported tile layout')
   local.seek(start);local.write(read(start,end))
  local.flush()
  with rio.open(local.name) as ds:
   raw=ds.read(1,window=rio.windows.Window(x,y,n,n))
   if n==512:return raw.reshape(256,2,256,2).mean((1,3))
   if n==256:return raw
   raise ValueError('Unexpected native resolution')

def crop(f,crs,tr):
 sentinel=f['collection']=='sentinel-2-l2a'
 def band(name,qa=False):
  a=f['assets'][name];url=a['href'];u=urlparse(url)
  if u.scheme!='https' or not u.hostname or not u.hostname.endswith('.amazonaws.com'):raise ValueError('Requires public HTTPS COG on AWS')
  if sentinel:
   if str(f['properties'].get('proj:epsg'))!=crs.split(':')[1]:raise ValueError('Different UTM zone')
   v=window(url,tr)
  else:
   with rio.open(url) as src,WarpedVRT(src,crs=crs,transform=tr,width=256,height=256,resampling=Resampling.nearest if qa else Resampling.average,nodata=0) as ds:
    v=ds.read(1)
  if qa:return v
  ri=a.get('raster:bands',[{}])[0]
  off=ri.get('offset',0 if sentinel else -.2)
  if sentinel and f['properties'].get('earthsearch:boa_offset_applied'):off=0
  return np.where(v>0,v.astype('float32')*ri.get('scale',.0001 if sentinel else .0000275)+off,np.nan)
 if sentinel:mask=np.isin(band('scl',True),[4,5,6])
 else:mask=(band('qa_pixel',True)&63==0)&(band('qa_radsat',True)==0)
 if mask.mean()<.5:raise ValueError('Less than 50% clear coverage')
 import concurrent.futures as cf
 with cf.ThreadPoolExecutor(4) as pool:
  data=np.stack(list(pool.map(band,['blue','green','red','nir' if sentinel else 'nir08','swir16','swir22'])))
 valid=mask&np.isfinite(data).all(0)&(data>0).all(0)
 data[:,~valid]=-9999
 return data,valid
def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('site');p.add_argument('out',type=Path)
 p.add_argument('--start',type=dt.date.fromisoformat);p.add_argument('--end',type=dt.date.fromisoformat)
 p.add_argument('--before',type=int,default=60);p.add_argument('--after',type=int,default=60)
 p.add_argument('--cloud',type=float,default=30);p.add_argument('--source',choices=['sentinel-2-l2a','landsat-c2-l2'],default='sentinel-2-l2a')
 p.add_argument('--catalog-only',action='store_true');a=p.parse_args()
 sites={r['event_id']:r for r in csv.DictReader(open(root/'public/data/events.csv'))}
 if a.site not in sites:p.error('Use event_001 through event_040')
 v=sites[a.site];x,y=float(v['longitude']),float(v['latitude']);crs='EPSG:'+v['epsg']
 start=a.start or dt.date.fromisoformat(v['start_anchor']);end=a.end or dt.date.fromisoformat(v['end_anchor'])
 if end<start or not 0<=a.cloud<=100 or not 1<=min(a.before,a.after)<=max(a.before,a.after)<=365:p.error('Check date order, 1–365 days and cloud percentage')
 a.out.mkdir(parents=True,exist_ok=False)
 (east,),(north,)=transform('EPSG:4326',crs,[x],[y]);tr=rio.transform.from_origin(round(east/20)*20-2560,round(north/20)*20+2560,20,20)
 previous=None
 for key,l,h in [('pre_fire',start-dt.timedelta(a.before),start-dt.timedelta(1)),('post_fire',end+dt.timedelta(1),end+dt.timedelta(a.after))]:
  hits=search(x,y,l,h,a.source,a.cloud)
  (a.out/(key+'.json')).write_text(json.dumps(hits))
  print(key,len(hits),'catalogue matches',flush=True)
  if not hits:raise ValueError('No matches. Widen the observation window or cloud threshold.')
  if a.catalog_only:continue
  for f in hits[:5]:
   try:
    with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='20',GDAL_HTTP_MAX_RETRY='1'):
     data,mask=crop(f,crs,tr)
    common=mask if previous is None else mask&previous
    if common.reshape(16,16,16,16).sum((1,3)).max()<192:raise ValueError('No qualifying patch')
    with rio.open(a.out/(key+'.tif'),'w',driver='GTiff',width=256,height=256,count=6,dtype='float32',crs=crs,transform=tr,nodata=-9999,compress='deflate') as out:
     out.write(data);out.descriptions=('blue','green','red','nir','swir1','swir2');out.update_tags(scene=f['id'],source=a.source)
    previous=mask;print(f['id'],common.mean());break
   except (KeyError,ValueError,requests.RequestException,rio.errors.RasterioError) as exc:print(f['id'],str(exc)[:150],file=sys.stderr)
  else:raise ValueError('No suitable public asset among first five candidates. Check access and coverage.')
 if not a.catalog_only and a.source=='sentinel-2-l2a':
  subprocess.run([sys.executable,str(root/'science/predict_pair.py'),*[str(a.out/k) for k in ('pre_fire.tif','post_fire.tif','forecast.csv')]],check=True)
if __name__=='__main__':
 try:main()
 except (OSError,ValueError,requests.RequestException,subprocess.CalledProcessError) as e:sys.exit('Collection stopped. '+str(e)[:220]+' Use a new output folder for retry.')
