"""Compare aligned 20 m six-band rasters. Requires GDAL CLI and NumPy."""
from pathlib import Path
import argparse,subprocess,json,csv,tempfile,gzip,numpy as np
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("pre")
p.add_argument("post")
p.add_argument("output")
args=p.parse_args()
def run(*a):return subprocess.check_output(a,timeout=120)
def read(name,d):
 path=Path(name).resolve(strict=True)
 assert path.suffix.lower() in ('.tif','.tiff') and path.stat().st_size<256_000_000
 info=json.loads(run('gdalinfo','-json',str(path)))
 w,h=info['size']
 if len(info['bands'])!=6 or w%16 or h%16 or w*h>4194304:raise ValueError('Six bands required, dimensions divisible by 16, up to 4M pixels')
 tr=info['geoTransform']
 if tr[1:3]!=[20,0] or tr[4:]!=[0,-20] or 'PROJCRS' not in info['coordinateSystem']['wkt']:raise ValueError('Requires projected north-up 20 m grid')
 if any(b.get('description','').lower() not in ('',n) for b,n in zip(info['bands'],['blue','green','red','nir','swir1','swir2'])):raise ValueError('Band order must be blue green red nir swir1 swir2')
 out=str(Path(d)/(str(len(list(Path(d).glob('*.bin'))))+'.bin'))
 run('gdal_translate','-q','-of','ENVI','-ot','Float32','-co','INTERLEAVE=BSQ',str(path),out)
 b=np.fromfile(out,dtype='<f4').reshape(6,h,w).astype(float)
 for i,r in enumerate(info['bands']):b[i,b[i]==r.get('noDataValue',-32768)]=np.nan
 b[:,(b<=0).any(axis=0)]=np.nan
 n=b[3];z=b[[2,5,4]]
 return (info['size'],tr,info['coordinateSystem']['wkt']),(n-z)/(n+z)
with tempfile.TemporaryDirectory() as d:
 a,x=read(args.pre,d);b,y=read(args.post,d)
if a!=b:raise ValueError('Image grids differ')
media=Path(__file__).resolve().parents[1]/'public/media'
models=json.loads(gzip.decompress(b''.join((media/f'm{i}.bin').read_bytes() for i in range(8))))[0]
def forest(trees,f):
 total=0
 for l,r,j,t,v in trees:
  i=0
  while l[i]>=0:i=l[i] if float(np.float32(f[j[i]]))<=t[i] else r[i]
  total+=v[i]
 return total/len(trees)
with open(args.output,'x',newline='') as file:
 out=csv.writer(file);out.writerow('grid_id,x,y,valid,pre_ndvi,post_ndvi,pre_nbr,post_nbr,pre_ndmi,post_ndmi,months,OLS,RF2,RF6'.split(','))
 w,h=a[0]
 for i in range(0,h,16):
  for j in range(0,w,16):
   v=np.stack([x[:,i:i+16,j:j+16],y[:,i:i+16,j:j+16]],axis=1).reshape(6,256)
   mask=np.isfinite(v).all(axis=0)
   if mask.sum()<192:continue
   f=v[:,mask].mean(1).round(5)
   for k,(weights,small,full) in enumerate(models,1):
    out.writerow([i//16*(w//16)+j//16,a[1][0]+20*(j+8),a[1][3]-20*(i+8),mask.sum(),*f,k*12,weights[0]+np.dot(weights[1:],f),forest(small,f),forest(full,f)])
