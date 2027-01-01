import test from 'node:test'
import assert from 'node:assert/strict'
import account from '../api/account.js'
const host='firelens-srm.vercel.app'
async function call(url='',cookie='',body=null,origin='https://'+host){
 const headers={}
 const res={setHeader(k,v){headers[k]=v},end(x){this.data=x?.startsWith('<')?x:x&&JSON.parse(x)}}
 await account({url:'/api/account'+url,headers:{host,origin,cookie,'x-firelens':'account'},method:body?'POST':'GET',body},res)
 return {headers,data:res.data,status:res.statusCode}
}
test('GitHub sign-in, forged state, session and logout',async t=>{
 process.env.GITHUB_CLIENT_SECRET='test-only'
 const start=await call('?login=github')
 const dest=new URL(start.headers.Location)
 assert.equal(dest.hostname,'github.com')
 assert.equal(dest.searchParams.get('code_challenge_method'),'S256')
 const flow=start.headers['Set-Cookie'].split(';')[0]
 const state=dest.searchParams.get('state')
 const fetch=t.mock.method(globalThis,'fetch',async url=>({ok:true,json:async()=>url.includes('access_token')?{access_token:'fake'}:{login:'example',id:82}}))
 assert.equal((await call('?code=bad&state=wrong',flow)).headers.Location,'/?signin=cancelled')
 assert.equal(fetch.mock.callCount(),0)
 const ok=await call('?code=test&state='+state,flow)
 assert.equal(ok.headers.Location,'/#view=8')
 const cookie=ok.headers['Set-Cookie'][1].split(';')[0]
 assert.equal((await middleware(new Request("https://"+host+"/app.js",{headers:{cookie}}))).headers.get("x-middleware-next"),"1")
 assert.equal((await call('',cookie)).data.user.login,'example')
 assert.equal((await call('',cookie+'X')).data.user,null)
 assert.equal((await call('',cookie,{logout:true},'https://other.example')).status,403)
 assert.match((await call('',cookie,{logout:true})).headers['Set-Cookie'][0],/Max-Age=0/)
})
import middleware from '../middleware.js'
import {googleUser} from '../api/account.js'
import {SignJWT,generateKeyPair} from 'jose'
test('Google verification and private data gate',async()=>{
 const {publicKey,privateKey}=await generateKeyPair('RS256')
 const token=await new SignJWT({email:'demo@example.com',email_verified:true,nonce:'abc'}).setProtectedHeader({alg:'RS256'}).setIssuer('https://accounts.google.com').setAudience('app').setSubject('42').setIssuedAt().setExpirationTime('5m').sign(privateKey)
 assert.equal((await googleUser(token,'app','abc',publicKey)).uid,'google:42')
 await assert.rejects(googleUser(token,'app','other',publicKey))
 await assert.rejects(googleUser(token,'other','abc',publicKey))
 assert.equal((await middleware(new Request('https://'+host+'/app.js'))).status,401)
 const login=await (await middleware(new Request('https://'+host))).text()
 assert.match(login,/<h2>Sign in<[/]h2>/)
 assert.doesNotMatch(login,/create (your |an )?account|sign up|first visit/i)
 for(const provider of ['google','github'])assert.ok(login.includes('/api/account?login='+provider))
})

import vm from 'node:vm'
test('Native Google link and isolated callback',async()=>{
 process.env.GITHUB_CLIENT_SECRET='test-only'
 process.env.GOOGLE_CLIENT_ID='test.apps.googleusercontent.com'
 const html=await (await middleware(new Request('https://'+host))).text()
 assert.match(html,/href="\/api\/account\?login=google"/)
 assert.ok(!html.includes('gsi/client'))
 const start=await call('?login=google'),url=new URL(start.headers.Location)
 assert.equal(url.origin,'https://accounts.google.com')
 assert.equal(url.searchParams.get('response_type'),'id_token')
 assert.equal(url.searchParams.get('redirect_uri'),'https://'+host+'/api/account?provider=google')
 const flow=start.headers['Set-Cookie'].split(';')[0]
 assert.equal(flow.split('=')[1],url.searchParams.get('state')+'.'+url.searchParams.get('nonce'))
 assert.equal((await call('',flow,{google:'test',state:'wrong'})).status,409)
 assert.equal((await call('',flow,{google:'test',state:url.searchParams.get('state')})).status,401)
 const callback=await call('?provider=google')
 assert.match(callback.headers['Content-Security-Policy'],/default-src 'none'/)
 const js=callback.data.split(/<script nonce="[^"]+">/)[1].split('</script>')[0]
 for(const user of [null,{login:'test'}]){
  let steps=[]
  await vm.runInNewContext(js,{URLSearchParams,AbortSignal,history:{replaceState(){steps.push('clean')}},location:{hash:'#id_token=fake&state=example',replace(url){steps.push(url)}},fetch:async(p,opt)=>{if(opt.method){assert.equal(JSON.parse(opt.body).state,'example');steps.push('verify')}return {ok:true,json:async()=>({user})}}})
  assert.deepEqual(steps,['clean','verify',user?'/#view=8':'/?signin=cookies'])
 }
})
