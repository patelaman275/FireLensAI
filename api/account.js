import {randomBytes,createHash,hkdfSync} from 'node:crypto'
import {SignJWT} from 'jose'

const origin40='https://firelens-srm.vercel.app', callback40=origin40+'/api/account'
const client40='Ov23libN01bYB7Td9vyO'
const nonce40=()=>randomBytes(32).toString('base64url')
const digest40=value=>createHash('sha256').update(value).digest('base64url')
function secret40(secret){return new Uint8Array(hkdfSync('sha256',secret,'FireLensAI','github-session-v1',32))}
function set40(name,value,age){
 return '__Host-fl_'+name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age
}
const googleKeys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
export async function googleUser(token,client,nonce,keys=googleKeys){
 if(!client||!nonce||typeof token!=='string'||token.length>8192)throw Error()
 const {payload:p}=await jwtVerify(token,keys,{algorithms:['RS256'],issuer:['accounts.google.com','https://accounts.google.com'],audience:client,requiredClaims:['exp','iat','sub','email','email_verified','nonce'],maxTokenAge:'10m'})
 if(p.nonce!==nonce||p.email_verified!==true||!p.sub||typeof p.email!=='string'||!p.email.includes('@')||(p.azp&&p.azp!==client))throw Error()
 return {uid:'google:'+p.sub,login:p.email.split('@')[0]}
}
async function verifyVisitor(req,res,cookies,send,redirect,q){
 const secret=process.env.TURNSTILE_SECRET_KEY?.trim()
 if(!secret&&!process.env.TURNSTILE_SITE_KEY && process.env.VERCEL_ENV!=='production')return true
 if(!secret||!process.env.TURNSTILE_SITE_KEY){send(503,{error:'Verification unavailable'});return false}
 const key=new Uint8Array(hkdfSync('sha256',secret,'FireLensAI','visitor-v1',32))
 if(req.method==='POST'&&q.has('verify')){
  if(req.headers.origin!==origin40||req.headers['x-firelens']!=='verify'){send(403,{});return false}
  try{
   const token=req.body?.token
   if(typeof token!=='string'||!token||token.length>2048){send(400,{});return false}
   const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
    method:'POST',body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(8500)})
   if(!response.ok)throw Error()
   const result=await response.json()
   if(result.success!==true||result.hostname!=='firelens-srm.vercel.app'||result.action!=='signin'){send(403,{});return false}
   const jwt=await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setIssuer(origin40).setAudience('fl-visitor').setExpirationTime('1h').sign(key)
   res.setHeader('Set-Cookie',set40('visitor',jwt,3600))
   send(200,{verified:true})
  }catch{send(503,{error:'Please retry verification'})}
  return false
 }
 if(q.has('login')||q.has('code')||(req.method==='POST'&&(req.body?.logout!==true||req.body?.google))){
  try{
   await jwtVerify(cookies['__Host-fl_visitor'],key,{algorithms:['HS256'],issuer:origin40,audience:'fl-visitor',requiredClaims:['iat','exp'],maxTokenAge:'1h'})
  }catch{
   if(req.method==='GET')redirect('/?signin=expired')
   else send(403,{error:'Verification required'})
   return false
  }
 }
 return true
}
async function github40(req,res,secret,cookies,send){
 const url=new URL(req.url,origin40),q=url.searchParams,key=secret40(secret)
 res.setHeader('Referrer-Policy','no-referrer')
 const redirect=dest=>{res.statusCode=303;res.setHeader('Location',dest);res.end()}
 if(!await verifyVisitor(req,res,cookies,send,redirect,q))return
 if(req.method==='GET'&&q.get('login')==='google'){
  const client=process.env.GOOGLE_CLIENT_ID?.trim()
  if(!client)return redirect('/?signin=unavailable')
  const state=nonce40(),nonce=nonce40()
  res.setHeader('Set-Cookie',set40('google',state+'.'+nonce,600))
  return redirect('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({
   client_id:client,redirect_uri:callback40+'?provider=google',response_type:'id_token',
   scope:'openid email',prompt:'select_account',nonce,state
  }))
 }
 if(req.method==='GET'&&q.get('provider')==='google'){
  const scriptNonce=nonce40()
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'nonce-"+scriptNonce+"'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
  res.statusCode=200
  return res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>FireLensAI · Signing in</title>
  <p>Checking your Google account…</p><a href="/">Return to sign in</a>
  <script nonce="${scriptNonce}">
  (async()=>{
   const params=new URLSearchParams(location.hash.slice(1))
   history.replaceState(null,'','/api/account?provider=google')
   const google=params.get('id_token'),state=params.get('state')
   if(!google||!state)return location.replace('/?signin=cancelled')
   try{
    const response=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json','X-FireLens':'account'},body:JSON.stringify({google,state}),signal:AbortSignal.timeout(18000)})
    if(!response.ok)return location.replace('/?signin='+(response.status===409?'expired':'verification'))
    const check=await fetch('/api/account',{cache:'no-store',signal:AbortSignal.timeout(10000)})
    if(!(await check.json()).user)return location.replace('/?signin=cookies')
    location.replace('/#view=8')
   }catch{location.replace('/?signin=network')}
  })()
  </script>`)
 }
 if(req.method==='GET'&&q.get('login')==='github'){
  const state=nonce40(),verifier=nonce40()
  res.setHeader('Set-Cookie',set40('flow',state+'.'+verifier,600))
  return redirect('https://github.com/login/oauth/authorize?'+new URLSearchParams({
   client_id:client40,redirect_uri:callback40,state,scope:'',code_challenge:digest40(verifier),code_challenge_method:'S256'
  }))
 }
 if(req.method==='GET'&&(q.has('code')||q.has('error')||q.has('state'))){
  const [state,verifier]=(cookies['__Host-fl_flow']||'').split('.')
  const clear=set40('flow','',0)
  res.setHeader('Set-Cookie',clear)
  if(!state||!verifier||state!==q.get('state')||!q.get('code')||q.has('error'))return redirect('/?signin=cancelled')
  try{
   const r=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000),body:new URLSearchParams({client_id:client40,client_secret:secret,redirect_uri:callback40,code:q.get('code'),code_verifier:verifier})})
   if(!r.ok)throw Error()
   const {access_token}=await r.json()
   if(!access_token)throw Error()
   const me=await fetch('https://api.github.com/user',{headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+access_token,'User-Agent':'FireLensAI'},signal:AbortSignal.timeout(10000)})
   if(!me.ok)throw Error()
   const {id,login}=await me.json()
   if(!Number.isSafeInteger(id)||id<=0||typeof login!=='string'||!login)throw Error()
   const jwt=await new SignJWT({login}).setProtectedHeader({alg:'HS256'}).setIssuer(origin40).setAudience('FireLensAI').setSubject('github:'+id).setIssuedAt().setExpirationTime('1h').sign(key)
   res.setHeader('Set-Cookie',[clear,set40('gh',jwt,3600)])
   return redirect('/#view=8')
  }catch{return redirect('/?signin=failed')}
 }
 if(req.method==='GET'){
  let user=null
  if(cookies['__Host-fl_gh']){
   try{
    const {payload}=await jwtVerify(cookies['__Host-fl_gh'],key,{algorithms:['HS256'],issuer:origin40,audience:'FireLensAI',requiredClaims:['exp','iat','sub','login'],maxTokenAge:'1h'})
    user={uid:payload.sub,login:payload.login,expires:payload.exp}
   }catch{res.setHeader('Set-Cookie',set40('gh','',0))}
  }
  return send(200,{configured:true,github:true,user})
 }
 if(req.method==='POST'&&req.headers.origin===origin40&&req.headers['x-firelens']==='account'){
  try{
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body
   if(body?.google){
    const [state,nonce]=(cookies['__Host-fl_google']||'').split('.')
    if(!nonce||!state||body.state!==state)return send(409,{error:'Sign-in expired'})
    const clear=set40('google','',0)
    res.setHeader('Set-Cookie',clear)
    try{
     const user=await googleUser(body.google,process.env.GOOGLE_CLIENT_ID?.trim(),nonce)
     const jwt=await new SignJWT({login:user.login}).setProtectedHeader({alg:'HS256'}).setIssuer(origin40).setAudience('FireLensAI').setSubject(user.uid).setIssuedAt().setExpirationTime('1h').sign(key)
     res.setHeader('Set-Cookie',[clear,set40('gh',jwt,3600)])
     return send(200,{user})
    }catch{return send(401,{error:'Google sign-in failed'})}
   }
   if(body?.logout===true){
    res.setHeader('Set-Cookie',[set40('gh','',0),set40('flow','',0),set40('google','',0)])
    return send(200,{user:null})
   }
  }catch{}
 }
 return send(403,{error:'Unauthorized request'})
}
import {createRemoteJWKSet,jwtVerify} from 'jose'
const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'))
export async function identity(token,id,publicKeys=keys){
 const {payload:p}=await jwtVerify(token,publicKeys,{algorithms:['RS256'],issuer:'https://securetoken.google.com/'+id,audience:id,requiredClaims:['sub','exp','iat','auth_time','email','email_verified'],maxTokenAge:'1h'})
 if(p.email_verified!==true||typeof p.email!=='string'||!p.email.includes('@')||!p.sub||p.sub.length>128||p.firebase?.sign_in_provider!=='password'||p.auth_time>Math.floor(Date.now()/1000))throw Error('Rejected')
 return {email:p.email,uid:p.sub,expires:p.exp}
}
export default async function account(req,res){
 const id=process.env.FIREBASE_PROJECT_ID?.trim(),apiKey=process.env.FIREBASE_WEB_API_KEY?.trim()
 const local=/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host||'')
 const prefix=local?'fl_':'__Host-fl_'
 const cookies=Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=')))
 const cookie=(val,age)=>prefix+'session='+val+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(local?'':'; Secure')
 const send=(code,data)=>{res.statusCode=code;res.end(JSON.stringify(data))}
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Content-Type','application/json')
 const githubSecret=process.env.GITHUB_CLIENT_SECRET?.trim()
 if(githubSecret&&req.headers.host==='firelens-srm.vercel.app')return github40(req,res,githubSecret,cookies,send)
 if(!id||!apiKey)return send(200,{configured:false})
 if(req.method==='GET'){
  let user=null
  if(cookies[prefix+'session'])try{user=await identity(cookies[prefix+'session'],id)}catch{res.setHeader('Set-Cookie',cookie('',0))}
  return send(200,{configured:true,apiKey,user})
 }
 if(req.method!=='POST'||req.headers.origin!==(local?'http://':'https://')+req.headers.host||req.headers['x-firelens']!=='account')return send(403,{error:'Unauthorized request'})
 try{
  const body=typeof req.body==='string'?JSON.parse(req.body):req.body
  if(body?.logout===true){res.setHeader('Set-Cookie',cookie('',0));return send(200,{user:null})}
  if(typeof body?.credential!=='string'||body.credential.length>3800)throw Error()
  const user=await identity(body.credential,id)
  res.setHeader('Set-Cookie',cookie(body.credential,Math.max(0,user.expires-Math.floor(Date.now()/1000))))
  send(200,{user})
 }catch{send(401,{error:'Check your inbox and verify your email before you sign in.'})}
}
