"""Acquire spatially aligned dual-polarization Sentinel-1 cutouts for the Milton pilot."""
import json,requests,rasterio as rio,numpy as np
from pathlib import Path
from rasterio.warp import reproject,Resampling
api='https://planetarycomputer.microsoft.com/api/'
params=dict(collections='sentinel-1-rtc',bbox='150.18,-35.23,150.20,-35.20',datetime='2019-10-01T00:00:00Z/2020-03-01T00:00:00Z',limit=50)
cat=requests.get(api+'stac/v1/search',params=params,timeout=45);cat.raise_for_status()
items=cat.json()['features']
with rio.open('sample9/pre_fire.tif') as ref:
 box=','.join(str(int(v)) for v in ref.bounds)
 for key,date in [('before','2019-11-18'),('after','2020-01-29')]:
  scene=next(f for f in items if f['properties']['datetime'].startswith(date) and f['properties']['sat:relative_orbit']==147)
  path=Path('research/'+key+'.tif')
  r=requests.get(api+'data/v1/item/bbox/'+box+'/256x256.tif',params=dict(collection='sentinel-1-rtc',item=scene['id'],assets=['vv','vh'],coord_crs='EPSG:32755',dst_crs='EPSG:32755'),timeout=75)
  if not r.ok:raise ValueError((r.status_code,r.text[:110]))
  with rio.MemoryFile(r.content) as mem,mem.open() as src:
   assert src.count>=2 and src.crs and src.dtypes[0] in ['float32','float64']
   data=np.zeros((2,256,256),np.float32)
   reproject(src.read([1,2]),data,src_transform=src.transform,src_crs=src.crs,dst_transform=ref.transform,dst_crs=ref.crs,resampling=Resampling.average)
   assert (data>0).mean()>.8
   with rio.open(path,'w',driver='GTiff',width=256,height=256,count=2,crs=ref.crs,transform=ref.transform,dtype='float32',nodata=0,compress='deflate') as ds:
    ds.write(data);ds.descriptions=('vv','vh');ds.update_tags(scene=scene['id'])
   print(key,scene['id'],np.median(data))
