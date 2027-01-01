"""Run from project root. Preserve site splits. No inventory cells enter training."""
import csv,json,collections,math
from pathlib import Path
import numpy as np, sklearn
from sklearn.linear_model import LinearRegression,Ridge
from sklearn.ensemble import RandomForestRegressor,ExtraTreesRegressor,HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from threadpoolctl import threadpool_limits
threadpool_limits(1)
base=Path('public')
def js(name):return json.JSONDecoder().raw_decode((base/(name+'.js')).read_text().split('=',1)[1].lstrip())[0]
def rows(name):return list(csv.DictReader((base/'data'/(name+'.csv')).open()))
sites=js('sites');ctx=js('context');reg=js('registry');india=js('india')['sites']
assert len({s['event_id'] for s in sites})==len(sites)
results=[]
with (base/'data/study_patches.csv').open('w') as f:
 w=csv.writer(f);w.writerow('site split square pre_green post_green pre_burn post_burn pre_moisture post_moisture year1 year2 year3'.split())
 for s in sites:
  assert len(set(r[0] for r in s['rows']))==len(s['rows'])
  for r in s['rows']:w.writerow([s['event_id'],s['split'],*r])
for h in range(3):
 def sample(split):
  return np.array([r[1:7]+[r[7+h]] for s in sites if s['split']==split for r in s['rows'] if r[7+h]!=None],float)
 train=sample('train')
 for m in [LinearRegression(),Ridge(alpha=1),RandomForestRegressor(n_estimators=60,min_samples_leaf=8,random_state=42),ExtraTreesRegressor(n_estimators=60,min_samples_leaf=8,random_state=42),HistGradientBoostingRegressor(max_iter=80,early_stopping=False,random_state=42)]:
  m.fit(train[:,:6],train[:,6])
  for split in ['validation','test']:
   a=sample(split);pred=m.predict(a[:,:6]);results.append([h+1,split,type(m).__name__,len(a),round(mean_absolute_error(a[:,6],pred),5),round(np.sqrt(np.mean((a[:,6]-pred)**2)),5)])
with (base/'data/benchmark.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['year','split','model','n','mae','rmse']);w.writerows(results)
cells=rows('coarse_cells')+rows('additional_cells');inv=rows('inventory_observations')+rows('additional_observations')
keys=set((r['id'],r['cell']) for r in cells)
years=collections.defaultdict(set)
for r in inv:
 if int(r['usable'])>0:years[r['id']].add(int(r['days'])//365)
obs={(s['event_id'],r[0]) for s in sites for r in s['obs']+ctx[s['event_id']]['obs']}
obs.update((r['site'],r['date']) for r in rows('years') if float(r['valid_fraction'])>0)
obs.update((k,d) for k,v in india.items() for d in v['dates'])
coarse={(r['id'],r['date']) for r in inv if int(r['usable'])>0}
data=dict(added=json.load(open('public/data/additional.json')),indian=len({r['id'] for r in inv if r['country']=='India'}),core=len(sites),patches=sum(len(s['rows']) for s in sites),india=len(india),inventory=len(reg),countries=len(set([r[5] for r in reg]+[s['country'] for s in sites])),fine=len(obs),coarse=len(coarse),cells=len(keys),paired=len(set(r[0] for r in keys)),y5=sum(5 in v for v in years.values()),bench=results,version=sklearn.__version__)
print({k:v for k,v in data.items() if k!='bench'})
(base/'evidence.js').write_text('const evidence42='+json.dumps(data)+';')
