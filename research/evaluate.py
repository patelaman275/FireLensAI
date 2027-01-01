"""Run from project root. Geographic evaluation with disjoint country folds."""
import csv,json,hashlib,time
from pathlib import Path
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
import pyarrow.parquet as pq
from rasterio.warp import transform
def read(name):return json.JSONDecoder().raw_decode(Path('public/'+name+'.js').read_text().split('=',1)[1])[0]
sites=read('sites')
def save(path,cols,data):
 with open(path,'w',newline='') as f:
  w=csv.writer(f);w.writerow(cols.split());w.writerows(data)
meta=Path('research/california.parquet')
if not meta.exists():
 import requests
 r=requests.get('https://huggingface.co/datasets/DarthReca/california_burned_areas/resolve/main/metadata.parquet',timeout=90);r.raise_for_status();meta.write_bytes(r.content)
t=pq.read_table(meta)
ca=[s for s in sites if s['country']=='USA']
overlap=[]
for s in ca:
 (east,),(north,)=transform(4326,s['epsg'],[s['longitude']],[s['latitude']])
 ids=set();posts=set();pre=set()
 for batch in t.to_batches(max_chunksize=1024):
  data=batch.to_pydict()
  for i,code in enumerate(data['crs']):
   if code!=s['epsg']:continue
   x=data['x'][i];y=data['y'][i]
   if max(x)<east-2570 or min(x)>east+2570 or min(y)>north+2570 or max(y)<north-2570:continue
   ids.add(data['uuid'][i]);(posts if data['post'][i] else pre).add(data['name'][i])
 overlap.append([s['event_source'],len(ids),len(pre),len(posts)])
print(overlap,flush=True)
save('public/data/overlap.csv','site spatial_UUIDs pre_scenes post_scenes',overlap)
records=[];metadata=read('soil')['sites']
for s in sites:
 e=metadata[s['event_id']]
 for row in s['rows']:records.append([s['event_id'],s['country'],s['split'],*row])
save('hub/dataset/patches.csv','site country split grid pre_ndvi post_ndvi pre_nbr post_nbr pre_ndmi post_ndmi y1 y2 y3',records)
results=[]
for country in sorted(set(s['country'] for s in sites)):
 for h in range(3):
  sub=[r for r in records if r[10+h]!=None]
  train=np.array([r[1]!=country for r in sub])
  x=np.array([r[4:10] for r in sub]);y=np.array([r[10+h] for r in sub]);site=np.array([r[0] for r in sub])[~train]
  env=np.array([[metadata[r[0]][k] for k in ['root30','top30','root90','rain','temp','dem']] for r in sub])
  err=[]
  for mode,features in [('pre',x),('ols',x),('rf',x),('env',np.column_stack([x,env]))]:
   if mode=='pre':pred=features[~train,0]
   else:
    m=LinearRegression() if mode=='ols' else RandomForestRegressor(n_estimators=50,n_jobs=2,max_depth=12,min_samples_leaf=5,random_state=42)
    m.fit(features[train],y[train]);pred=m.predict(features[~train])
   diff=abs(y[~train]-pred)
   err.append(round(float(np.mean([diff[site==k].mean() for k in set(site)])),5))
  results.append([country,h+1,len(set(site)),len(site),*err]);print(results[-1],flush=True)
save('public/data/geography.csv','country year sites patches pre linear forest forest_env',results)
out=dict(rows=t.num_rows,uuid=len(set(t['uuid'].to_pylist())),scenes=len(set(t['name'].to_pylist())),overlap=overlap,country=results,metadata_sha256=hashlib.sha256(meta.read_bytes()).hexdigest())
Path('public/audit11.js').write_text('const audit11='+json.dumps(out)+';')
