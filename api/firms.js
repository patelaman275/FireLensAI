// Bound the response by returning one most recent detection per geographic bin and age band.
const url='https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Global_7d.csv'
export function summarize(csv,now){
 const lines=csv.trim().split(/\r?\n/),head=lines.shift().split(',')
 const ix=['latitude','longitude','acq_date','acq_time','confidence','satellite'].map(x=>head.indexOf(x))
 if(ix.includes(-1))throw Error('Missing columns')
 const groups=new Map(),hours=[24,48,168],counts=[0,0,0]
 for(const line of lines){
  const row=line.split(','),[y,x,date,t,level,sat]=ix.map(j=>row[j])
  if(!y||!x||!/^\d{4}$/.test(t)||Math.abs(+y)>90||Math.abs(+x)>180||!Number.isFinite(+y+ +x)||sat!=='N20')continue
  const time=Date.parse(date+'T'+t.slice(0,2)+':'+t.slice(2)+'Z'),age=(now-time)/3600000
  if(!(age>=0&&age<=168))continue
  const band=hours.findIndex(h=>age<=h)
  counts[band]++
  const key=[band,Math.floor(+y),Math.floor(+x)].join('/')
  if(!groups.has(key)||time>groups.get(key)[2])groups.set(key,[+y,+x,time,['low','nominal','high'].includes(level)?level:'unreported'])
 }
 return {asOf:now,counts,points:[...groups.values()].sort((a,b)=>b[2]-a[2]).slice(0,30000)}
}
let cache,task
export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).end()
 try{
  if(!cache||Date.now()-cache.asOf>900000){
   task??=fetch(url,{signal:AbortSignal.timeout(20000)}).then(async r=>{
    if(!r.ok)throw Error()
    return summarize(await r.text(),Date.now())
   }).finally(()=>task=null)
   cache=await task
  }
  res.setHeader('Cache-Control','private, max-age=300')
  res.json(cache)
 }catch{res.status(503).json({error:'FIRMS unavailable'})}
}
