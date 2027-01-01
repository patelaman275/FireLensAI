import requests,json,datetime as dt,concurrent.futures as cf
from pathlib import Path
reg=json.load(open('public/data/registry.json'))
loc=reg[:24]+[v for v in reg[90:] if v[5]=='India'][:22]+[v for v in reg[90:] if v[5] in ['Brazil','Chile','Greece']]
def get(job):
 (k,_,x,y,d,c),year,band=job
 p=Path('extension9')/f'{k}_{year}_{band}.json'
 if p.exists():return
 start=dt.date.fromisoformat(d)+dt.timedelta(days=year*365-55)
 end=start+dt.timedelta(days=133)
 url=f'https://modis.ornl.gov/rst/api/v1/MOD13Q1/subset?latitude={round(y,5)}&longitude={round(x,5)}&band=250m_16_days_{band}&startDate={start.strftime("A%Y%j")}&endDate={end.strftime("A%Y%j")}&kmAboveBelow=3&kmLeftRight=3'
 try:
  r=requests.get(url,timeout=70);r.raise_for_status();a=r.json();assert a['subset'];a['source']=url;p.write_text(json.dumps(a));print(p,flush=True)
 except Exception as e:print(k,str(e)[:85],flush=True)
if __name__=='__main__':
 with cf.ThreadPoolExecutor(5) as pool:
  for i in range(0,len(loc),5):
   list(pool.map(get,[(r,y,b) for r in loc[i:i+5] for y in [0,1,2,3,4,5] for b in ['NDVI','pixel_reliability']]))
   if i==0 and not list(Path('extension9').glob('*.json')):break
