export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).end()
 try{
  const r=await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&limit=100',{signal:AbortSignal.timeout(8000)})
  if(!r.ok)throw Error()
  const {events}=await r.json()
  if(!Array.isArray(events))throw Error()
  res.setHeader('Cache-Control','public, s-maxage=600')
  res.json({events:events.slice(0,100)})
 }catch{res.status(503).json({error:'NASA unavailable'})}
}
