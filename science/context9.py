"""Separate MODIS inventory follow-up and exploratory MTBS window cross-validation."""
from pathlib import Path
import numpy as np,json,csv,datetime as dt, warnings
from rasterio.warp import reproject,Resampling
import rasterio as rio
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import f1_score,accuracy_score,confusion_matrix
root=Path('extension9')
out=Path('public/data')
registry=json.load(open(out/'registry.json'))
summary={};obs=[];pixels=[];train=[]
def median(a):
 with warnings.catch_warnings():
  warnings.simplefilter('ignore',RuntimeWarning)
  return np.nanmedian(np.stack(a),axis=0)
def labels(key,meta):
 p=Path('inputs/extension')/(key+'.tif')
 size=float(meta['cellsize']);tr=rio.transform.from_origin(float(meta['xllcorner']),float(meta['yllcorner'])+meta['nrows']*size,size,size)
 with rio.open(p) as ds:
  src=ds.read(1);dest=np.zeros((4,meta['nrows'],meta['ncols']),dtype='float32')
  for i in range(4):
   reproject((src==i+1).astype('float32'),dest[i],src_transform=ds.transform,src_crs=ds.crs,dst_transform=tr,dst_crs='+proj=sinu +R=6371007.181 +units=m +no_defs',resampling=Resampling.average)
 return np.where(dest.max(0)>=.6,dest.argmax(0)+1,0).flatten()
for k,n,x,y,start,c in registry:
 anchor=dt.date.fromisoformat(start);series=[];stages={};grid=None
 for yr in range(6):
  try:
   a,b=[json.load(open(root/f'{k}_{yr}_{band}.json')) for band in ['NDVI','pixel_reliability']]
  except (FileNotFoundError,json.JSONDecodeError):continue
  fields=['nrows','ncols','xllcorner','yllcorner','cellsize']
  if grid is None:grid=[a[f] for f in fields]
  assert grid==[a[f] for f in fields]==[b[f] for f in fields]
  qa={s['calendar_date']:s for s in b['subset']}
  for s in a['subset']:
   d=s['calendar_date']
   if d not in qa:continue
   days=(dt.date.fromisoformat(d)-anchor).days
   z=np.array(s['data'],float);valid=np.isin(qa[d]['data'],[0,1])&(z>=-2000)&(z<=10000)
   z=np.where(valid,z*.0001,np.nan)
   if valid.mean()<.1:continue
   value=round(float(np.nanmean(z)),5)
   obs.append([k,c,start,d,days,valid.sum(),len(z),value,a['source'],b['source']])
   series.append([d,value,round(100*valid.mean(),1)])
   if -65<=days<=-16:stages.setdefault(-1,[]).append(z)
   if 32<=days<=80:stages.setdefault(0,[]).append(z)
   for j in range(1,6):
    if abs(days-j*365)<=54:stages.setdefault(j,[]).append(z)
 if not series:continue
 st={j:median(v) for j,v in stages.items()}
 summary[k]=[len(series),series[0][0],series[-1][0],{str(j):round(float(np.nanmean(z)),4) for j,z in st.items()}]
 if {-1,0,3}<=set(st):
  for i in np.flatnonzero(np.isfinite(st[-1]+st[0]+st[3])):
   pixels.append([k,i,*[round(st[j][i],5) for j in [-1,0,3]]])
 if c=='USA' and {-1,0,1}<=set(st):
  lab=labels(k,a)
  for i in np.flatnonzero(np.isfinite(st[-1]+st[0]+st[1])&(lab>0)):
   train.append([k,i,st[-1][i],st[0][i],st[1][i],lab[i]])
def write(path,header,data):
 with open(path,'w',newline='') as f:
  w=csv.writer(f);w.writerow(header.split());w.writerows(data)
write(out/'inventory_observations.csv','id country anchor date days usable total mean_ndvi ndvi_url quality_url',obs)
write(out/'coarse_cells.csv','id cell before early year3',pixels)
write(out/'severity_cells.csv','id cell before early year1 reference',train)
folds=sorted({r[0] for r in train});pred=[];scores=[]
if len(folds)>=3:
 for k in folds:
  test=[r for r in train if r[0]==k]
  fit=[r for r in train if r[0]!=k]
  model=RandomForestClassifier(n_estimators=50,max_depth=8,min_samples_leaf=5,class_weight='balanced',random_state=19)
  model.fit([r[2:5] for r in fit],[r[5] for r in fit])
  y=[r[-1] for r in test];p=model.predict([r[2:5] for r in test])
  pred.extend([[k,r[1],r[5],guess] for r,guess in zip(test,p)])
  scores.append([k,len(test),accuracy_score(y,p)])
 write(out/'severity_predictions.csv','id cell actual predicted',pred)
y=[r[2] for r in pred];p=[r[3] for r in pred]
result=dict(sites=summary,observations=len(obs),cells=len(pixels),paired=len(set(r[0] for r in pixels)),countries=sorted(set(r[1] for r in obs)),folds=len(folds),labels=len(train),india=len([k for k in summary if k.startswith('India')]),f1=round(float(f1_score(y,p,labels=[1,2,3,4],average='macro',zero_division=0)),4) if pred else None,confusion=confusion_matrix(y,p,labels=[1,2,3,4]).tolist() if pred else [])
print({k:v for k,v in result.items() if k!='sites'})
Path('public/extension9.js').write_text('const follow9='+json.dumps(result)+';')
# Independent split by inventory ID for the auxiliary regression, without target tuning.
from sklearn.ensemble import RandomForestRegressor
ids=sorted({r[0] for r in pixels})
if len(ids)>=35:
 rng=np.random.default_rng(2027);rng.shuffle(ids)
 test=set(ids[:15]);val=set(ids[15:22])
 def split(k):return 'test' if k in test else 'validation' if k in val else 'train'
 fit=[r for r in pixels if split(r[0])=='train']
 rf=RandomForestRegressor(n_estimators=60,max_depth=9,min_samples_leaf=20,n_jobs=2,random_state=19)
 rf.fit([r[2:4] for r in fit],[r[4] for r in fit])
 predictions=rf.predict([r[2:4] for r in pixels])
 errors=[]
 for k in ids:
  mask=np.array([r[0]==k for r in pixels]);observed=np.array([r[4] for r in pixels if r[0]==k])
  before=np.array([r[2] for r in pixels if r[0]==k])
  errors.append([k,split(k),int(mask.sum()),float(abs(predictions[mask]-observed).mean()),float(abs(before-observed).mean())])
 write(out/'coarse_validation.csv','id split cells forest_mae before_mae',errors)
 result['aux']=[len(ids)-22,7,15,*[round(float(np.mean([r[j] for r in errors if r[1]=='test'])),4) for j in (3,4)]]
 print(result['aux'])
 Path('public/extension9.js').write_text('const follow9='+json.dumps(result)+';')
