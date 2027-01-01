import rasterio as rio,numpy as np,json,csv
from rasterio.warp import reproject,Resampling
from pathlib import Path
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import LeaveOneGroupOut
site=json.JSONDecoder().raw_decode(Path('public/sites.js').read_text().split('=',1)[1])[0][29]
with rio.open('research/reference.tif') as ref:
 layers=[]
 for when in ['before','after']:
  with rio.open('research/'+when+'.tif') as ds:
   a=np.full((2,256,256),np.nan,'float32')
   reproject(ds.read(),a,src_transform=ds.transform,src_crs=ds.crs,dst_transform=ref.transform,dst_crs=ref.crs,src_nodata=0,dst_nodata=np.nan,resampling=Resampling.average)
   layers.append(a)
data=[]
for grid,*r in site['rows']:
 y,x=divmod(grid,16)
 v=np.stack(layers)[:,:,16*y:16*y+16,16*x:16*x+16].reshape(4,256)
 good=(np.isfinite(v)&(v>0)).all(0)
 if good.sum()<192 or r[8] is None:continue
 radar=10*np.log10(np.median(v[:,good],axis=1))
 data.append([grid,(y//4)*4+x//4,*r[:6],*radar,r[8]])
arr=np.array(data);groups=arr[:,1];target=arr[:,-1];scores={}
for name,features in [('Optical',arr[:,2:8]),('Radar',arr[:,8:12]),('Combined',arr[:,2:12])]:
 pred=np.zeros(len(target))
 for tr,te in LeaveOneGroupOut().split(features,target,groups):
  model=RandomForestRegressor(n_estimators=100,min_samples_leaf=3,random_state=12).fit(features[tr],target[tr])
  pred[te]=model.predict(features[te])
 scores[name]=round(float(abs(pred-target).mean()),5)
 for row,p in zip(data,pred):row.append(p)
with open('public/data/radar.csv','w') as f:
 w=csv.writer(f);w.writerow('grid block pre_ndvi post_ndvi pre_nbr post_nbr pre_ndmi post_ndmi before_vv_db before_vh_db after_vv_db after_vh_db year3 optical radar combined'.split());w.writerows(data)
info=dict(n=len(data),blocks=len(set(groups)),scores=scores)
Path('public/pilot11.js').write_text('const pilot11='+json.dumps(info)+';');print(info)
