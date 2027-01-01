"""Keep the new MODIS extract separate from the published cross-validation folds."""
import json, csv, datetime as dt, warnings
from pathlib import Path
import numpy as np
out=Path('public/data')
root=Path('extension9')
registry=json.load(open(out/'registry.json'))
old={r['id'] for r in csv.DictReader((out/'inventory_observations.csv').open())}
obs=[];pixels=[];summary={}
def median(a):
 with warnings.catch_warnings():
  warnings.simplefilter('ignore',RuntimeWarning)
  return np.nanmedian(np.stack(a),axis=0)
for k,n,x,y,start,c in registry:
 if k in old:continue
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
for fname,header,data in [('additional_observations','id country anchor date days usable total mean_ndvi ndvi_url quality_url',obs),('additional_cells','id cell before early year3',pixels)]:
 with (out/(fname+'.csv')).open('w',newline='') as f:
  w=csv.writer(f);w.writerow(header.split());w.writerows(data)
assert len(set((r[0],r[1]) for r in pixels))==len(pixels)
(out/'additional.json').write_text(json.dumps(summary))
print(list(summary),len(obs),len(pixels))
