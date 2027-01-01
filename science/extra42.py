import subprocess,json,datetime as dt,concurrent.futures as cf
from pathlib import Path
reg=json.load(open('public/data/registry.json'))
loc=[next(r for r in reg if r[5]==c) for c in ['Canada','Mexico','Italy','Spain','South_Africa','Indonesia'] if any(r[5]==c for r in reg)]
def get(job):
 (k,_,x,y,d,c),year,band=job
 p=Path('extension9')/f'{k}_{year}_{band}.json'
 if p.exists():return
 start=dt.date.fromisoformat(d)+dt.timedelta(days=year*365-55)
 end=start+dt.timedelta(days=133)
 url=f'https://modis.ornl.gov/rst/api/v1/MOD13Q1/subset?latitude={round(y,5)}&longitude={round(x,5)}&band=250m_16_days_{band}&startDate={start.strftime("A%Y%j")}&endDate={end.strftime("A%Y%j")}&kmAboveBelow=3&kmLeftRight=3'
 try:
  a=json.loads(subprocess.check_output(['curl','-fsSL','-m','95',url]));assert a['subset'];a['source']=url;p.write_text(json.dumps(a));print(p,flush=True)
 except Exception as e:print(k,str(e)[:85],flush=True)
if __name__=='__main__':
 with cf.ThreadPoolExecutor(6) as pool:
  for i in range(0,len(loc),6):
   list(pool.map(get,[(r,y,b) for r in loc[i:i+6] for y in [0,3,5] for b in ['NDVI','pixel_reliability']]))
   if i==0 and not list(Path('extension9').glob('*.json')):break
