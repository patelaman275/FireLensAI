import test from 'node:test'
import assert from 'node:assert/strict'
import account from '../api/account.js'
const host='firelens-srm.vercel.app'
async function call(url='',cookie='',body=null,origin='https://'+host){
 const headers={}
 const res={setHeader(k,v){headers[k]=v},end(x){this.data=x?.startsWith('<')?x:x&&JSON.parse(x)}}
 await account({url:'/api/account'+url,headers:{host,origin,cookie,'x-firelens':url.includes('verify')?'verify':'account'},method:body?'POST':'GET',body},res)
 return {headers,data:res.data,status:res.statusCode}
}
import middleware from '../middleware.js'
test('Turnstile protects login and does not grant data access',async t=>{
 Object.assign(process.env,{GITHUB_CLIENT_SECRET:'test-only',GOOGLE_CLIENT_ID:'test',TURNSTILE_SITE_KEY:'testpublicwidget',TURNSTILE_SECRET_KEY:'mock-server-key',VERCEL_ENV:'production'})
 const page=(cookie='',path='/')=>middleware(new Request('https://'+host+path,{headers:{cookie}}))
 const html=await (await page()).text()
 assert.match(html,/challenges.cloudflare.com/)
 assert.ok(!html.includes('mock-server-key')&&!html.includes('id=googleBtn'))
 for(const provider of ['google','github'])assert.equal((await call('?login='+provider,'__Host-fl_visitor=bad')).headers.Location,'/?signin=expired')
 const verify=()=>call('?verify=1','',{token:'mock'})
 let result={success:true,action:'signin',hostname:host}
 t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>result}))
 for(const bad of [{success:false},{hostname:'wrong.example'},{action:'other'}]){
  const saved=result;result={...saved,...bad}
  assert.equal((await verify()).status,403);result=saved
 }
 const receipt=await verify()
 assert.equal(receipt.status,200)
 const cookie=receipt.headers['Set-Cookie'].split(';')[0]
 assert.match(await (await page(cookie)).text(),/id=googleBtn/)
 assert.equal((await page(cookie,'/media/event_001.json')).status,401)
 for(const provider of ['google','github'])assert.match((await call('?login='+provider,cookie)).headers.Location,/^https:/)
 t.mock.timers.enable({apis:['Date'],now:Date.now()+3700000})
 assert.equal((await call('?login=github',cookie)).headers.Location,'/?signin=expired')
})
