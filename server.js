import events from './api/events.js'
import firms from './api/firms.js'
import http from 'node:http'
import sirv from 'sirv'
import account from './api/account.js'
const serve=sirv('public',{dev:true,etag:true})
http.createServer(async(req,res)=>{
 const route=req.url.split('?')[0]
 if(route==='/api/firms'||route==='/api/events'){
  res.status=code=>{res.statusCode=code;return res}
  res.json=value=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value))}
  return route==='/api/events'?events(req,res):firms(req,res)
 }
 if(req.url.split('?')[0]!=='/api/account')return serve(req,res)
 let raw=''
 try{
  for await(const chunk of req){raw+=chunk;if(raw.length>8192){res.writeHead(413);return res.end()}}
  req.body=raw
  await account(req,res)
 }catch{res.writeHead(400);res.end()}
}).listen(Number(process.env.PORT||8080),process.env.HOST||'127.0.0.1')
