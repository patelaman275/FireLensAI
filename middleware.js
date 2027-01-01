import {jwtVerify} from 'jose'
const enc=s=>new TextEncoder().encode(s)
export async function valid(req){
 try{
 const jwt=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-fl_gh=([^;]+)/)?.[1]
 const secret=process.env.GITHUB_CLIENT_SECRET?.trim()
 if(!jwt||!secret)return false
 const base=await crypto.subtle.importKey('raw',enc(secret),'HKDF',false,['deriveBits'])
 const key=await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:enc('FireLensAI'),info:enc('github-session-v1')},base,256)
 const {payload}=await jwtVerify(jwt,new Uint8Array(key),{algorithms:['HS256'],issuer:'https://firelens-srm.vercel.app',audience:'FireLensAI',requiredClaims:['exp','iat','sub','login'],maxTokenAge:'1h'})
 return /^(github|google):.+/.test(payload.sub)
 }catch{return false}
}
async function verifiedVisitor(req){
 const token=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-fl_visitor=([^;]+)/)?.[1]
 if(!token)return false
 try{
  const base=await crypto.subtle.importKey('raw',enc(process.env.TURNSTILE_SECRET_KEY.trim()),'HKDF',false,['deriveBits'])
  const key=await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:enc('FireLensAI'),info:enc('visitor-v1')},base,256)
  await jwtVerify(token,new Uint8Array(key),{algorithms:['HS256'],issuer:'https://firelens-srm.vercel.app',audience:'fl-visitor',requiredClaims:['iat','exp'],maxTokenAge:'1h'})
  return true
 }catch{return false}
}
function challenge(site){
 const card=`<section aria-labelledby="heading">
 <div id="stamp" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z"/><path d="m8 12 3 3 5-6"/></svg></div>
 <h2 id="heading" role="status">Verifying your connection…</h2>
 <p id="hint">A quick security check before you sign in.</p>
 <div id="widget"></div>
 <noscript>Enable JavaScript to continue.</noscript>
 <button hidden id="retry">Try again</button>
 <small>Protected by Cloudflare Turnstile · <a style="display:inline;background:none;color:#8bf5d5;padding:0" href="/privacy">Privacy</a></small>
 </section></main>
 <script>
 const title=document.getElementById('heading'),hint=document.getElementById('hint'),retry=document.getElementById('retry'),widget=document.getElementById('widget')
 let done=false,pending=false
 retry.onclick=()=>location.reload()
 function failed(){
  if(done||pending)return
  title.textContent='Verification interrupted'
  hint.textContent='Check your connection and allow Cloudflare and cookies, then try again.'
  retry.hidden=false
 }
 const timer=setTimeout(failed,25000)
 async function confirmVisitor(token){
  if(done||pending)return
  pending=true;clearTimeout(timer);retry.hidden=true
  title.textContent='Verifying your connection…'
  try{
   const res=await fetch('/api/account?verify=1',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-FireLens':'verify'},body:JSON.stringify({token}),signal:AbortSignal.timeout(12000)})
   if(!res.ok||!(await res.json()).verified)throw Error()
   const check=await fetch('/',{cache:'no-store',signal:AbortSignal.timeout(8000)})
   if(check.headers.get('X-FireLens-Verified')!=='yes')throw Error()
   done=true;widget.hidden=true;document.body.classList.add('passed')
   title.textContent='Connection verified'
   hint.textContent='Opening sign-in…'
   setTimeout(()=>location.reload(),850)
  }catch{pending=false;failed()}
 }
 window.readyFL=()=>{
  clearTimeout(timer)
  try{turnstile.render(widget,{sitekey:'${site}',action:'signin',theme:'dark',size:widget.clientWidth<305?'compact':'flexible',callback:confirmVisitor,'error-callback':()=>{failed();return true},'expired-callback':failed,'timeout-callback':failed})}catch{failed()}
 }
 </script>
 <script src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=readyFL&render=explicit" async defer onerror="failed()"></script></html>`
 return login.slice(0,login.indexOf('<section>'))+card
}
export default async function middleware(req){
 const path=new URL(req.url).pathname
 if(path==='/privacy')return new Response(privacy,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
 if(['/api/account','/firelens.svg','/sw.js','/ocean.jpg'].includes(path)||await valid(req))return new Response(null,{headers:{'x-middleware-next':'1'}})
 const page=path==='/'||path==='/index.html'||req.headers.get('accept')?.includes('text/html')
 const site=process.env.TURNSTILE_SITE_KEY?.trim()
 const gated=page&&(site||process.env.VERCEL_ENV==='production')
 const passed=gated&&await verifiedVisitor(req)
 const screen=!gated||passed?login:/^[a-zA-Z0-9_-]{10,64}$/.test(site||'')?challenge(site):'Verification temporarily unavailable'
 return new Response(page?screen:'Sign in required',{status:page?200:401,headers:{'X-FireLens-Verified':passed?'yes':'no','Cache-Control':'private, no-store','Content-Type':page?'text/html; charset=utf-8':'text/plain','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin'}})
}
const login=`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>FireLensAI · Account</title><link rel=icon href=/firelens.svg>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:radial-gradient(ellipse at 14% 70%,#123655,transparent 55%),#050c17;color:white;font:16px system-ui;display:grid;place-items:center;padding:26px;overflow-x:hidden}
body:before{content:'';position:fixed;inset:0;background:radial-gradient(#ffffff66 .7px,transparent 1px) 0 0/97px 83px,radial-gradient(#ffffff33 1px,transparent 1.5px) 13px 24px/163px 131px;pointer-events:none}
main{width:min(1050px,100%);display:grid;grid-template-columns:1fr min(420px,45%);gap:8%;align-items:center;position:relative}
aside{position:relative;padding-bottom:44%;isolation:isolate}strong{display:flex;align-items:center;font-size:24px;letter-spacing:-1px}strong img{width:42px;margin-right:10px}i{color:#83f6d9}
h1{font-size:clamp(38px,4.8vw,68px);letter-spacing:-.055em;line-height:1.03;font-weight:600;margin:40px 0 16px}p{color:#b3c4d6;line-height:1.55;margin:12px 0 24px}
aside:before{content:'';position:absolute;z-index:-1;width:100%;aspect-ratio:1;top:58%;left:-8%;border-radius:50%;background:radial-gradient(circle at 50% 50%,transparent 65%,#68ccff77 70%),linear-gradient(#02111c22,#050c17 48%),url(/ocean.jpg) 0 45%/200% 100%;box-shadow:0 -4px 16px #6ddaff88,0 -8px 68px #36adff55;mask-image:linear-gradient(black 23%,transparent 49%);animation:orbit 130s linear infinite}
@keyframes orbit{to{background-position:0 0,0 0,200% 45%}}@media(prefers-reduced-motion:reduce){aside:before{animation:none}}
section{padding:34px;border-radius:26px;background:#101d2edb;border:1px solid #ffffff20;box-shadow:0 25px 90px #0006;backdrop-filter:blur(20px)}
a{font:600 14px system-ui;text-align:center;padding:12px 2px;border-radius:10px;cursor:pointer}
h2{letter-spacing:-1px;font-size:30px;margin:0}a{display:flex;align-items:center;justify-content:center;gap:10px;color:#051b1c;background:#8bf5d5;text-decoration:none;transition:.2s}a:hover{background:#baffea;transform:translateY(-2px)}small{display:block;color:#a6bacd;line-height:1.6;margin-top:20px}#googleBtn{margin-bottom:12px;background:white;color:#202124;position:relative;min-height:46px}#googleBtn svg,aside:before,body:before{pointer-events:none}#googleBtn:hover{background:#eaf2ff}#msg{color:#ffc795}
@media(max-width:760px){main{display:block;max-width:420px}aside{padding-bottom:10px}aside:before{top:45%;opacity:.35}h1{margin-top:22px;font-size:35px}section{padding:23px}aside p{font-size:14px}}
main,section,aside{min-width:0}section{background:linear-gradient(135deg,#26445a88,#0c192bc2);backdrop-filter:blur(24px) saturate(130%);border-color:#c2f5ff30;box-shadow:inset 0 1px #fff1,0 20px 80px #0006}
aside:before{background-size:100% 100%,100% 100%,200% 100%;animation-duration:88s;mask-image:linear-gradient(black 26%,transparent 57%)}
#heading{font-size:clamp(23px,2.2vw,28px);line-height:1.16;text-wrap:balance}
#stamp{width:52px;height:52px;display:grid;place-items:center;color:#84e3ff;background:#73dfff15;border:1px solid #83dbff55;border-radius:17px;margin-bottom:22px}
#widget{max-width:100%;min-height:66px}#widget:not([hidden]){display:grid;justify-items:center}
#retry{font:600 15px system-ui;width:100%;margin-top:12px;padding:12px;background:#8bf5d5;color:#082325;border:none;border-radius:12px;cursor:pointer}
.passed #stamp{color:#062c24;background:#76f6b4;box-shadow:0 0 36px #43ef9e55}
.passed h2{color:#99ffce}
@keyframes verified{0%{transform:scale(.8)}65%{transform:scale(1.13)}100%{transform:scale(1)}}
@media(prefers-reduced-motion:no-preference){.passed #stamp{animation:verified .5s ease-out}}
@media(max-width:760px){body{padding:18px}aside:before{top:25%;opacity:.8;width:100%;left:0}section{padding:20px}main{width:100%}}
@media(max-width:390px){body{padding:10px}section{padding:14px}aside p{margin-bottom:12px}}
</style><main><aside><strong><img src=/firelens.svg alt="">FireLens<i>AI</i></strong><h1>See what grew back<br>after a wildfire.</h1><p>Explore 242 mapped locations, compare satellite images and save places to revisit. Track three years of vegetation recovery across 40 study sites.</p></aside>
<section><h2>Sign in</h2><p>Sign in with Google or GitHub to explore satellite imagery and compare recovery.</p><a id=googleBtn href="/api/account?login=google"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h6a5 5 0 0 1-2.2 3.2v2.8h3.6c2.1-2 3.2-4.8 3.2-8.1Z"/><path fill="#34a853" d="M12 23c3 0 5.5-1 7.4-2.7l-3.6-2.8A6.6 6.6 0 0 1 5.7 14H2v2.9A11 11 0 0 0 12 23Z"/><path fill="#fbbc05" d="M5.7 14a7 7 0 0 1 0-4V7.1H2a11 11 0 0 0 0 9.8Z"/><path fill="#ea4335" d="M12 5.4c1.7 0 3.2.6 4.3 1.7l3.2-3.2A11 11 0 0 0 2 7.1L5.7 10A6.6 6.6 0 0 1 12 5.4Z"/></svg>Continue with Google</a><a href="/api/account?login=github"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1a11 11 0 0 0-3.5 21.4c.6.1.8-.2.8-.5v-2c-3 .7-3.7-1.3-3.7-1.3-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.5 1.2 3.2.9.1-.7.4-1.2.7-1.4-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.5-2.2 1.2-3-.1-.3-.5-1.4.1-3 0 0 1-.3 3.1 1a11 11 0 0 1 5.6 0c2.1-1.3 3.1-1 3.1-1 .6 1.6.2 2.7.1 3 .8.8 1.2 1.8 1.2 3 0 4.3-2.6 5.2-5.1 5.5.4.3.8 1 .8 2v3c0 .3.2.6.8.5A11 11 0 0 0 12 1"/></svg>Continue with GitHub</a><small id=msg role=status></small><small>Saved sites stay in this browser. <a style="display:inline;background:none;color:#8bf5d5;padding:0" href="/privacy">Privacy</a></small></section></main>
<script>
const msg=document.querySelector('#msg')
const reason=new URLSearchParams(location.search).get('signin')
if(reason)msg.textContent=({network:'Connection interrupted. Try again.',expired:'Sign-in expired. Start again in this tab.',cookies:'Allow cookies for FireLensAI and try again.',verification:'Google verification failed. Please try again.',unavailable:'Google is unavailable. Try GitHub.'})[reason]||'Sign-in was interrupted. Please try again.'
</script></html>`

const privacy=`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Privacy · FireLensAI</title><style>body{background:#071422;color:#d2e3ef;font:17px/1.65 system-ui;max-width:680px;margin:6vh auto;padding:24px}a{color:#80f4da}h1,h2{color:white}h2{font-size:20px}</style>
<a href="/">← FireLensAI</a><h1>Privacy notice</h1><p>FireLensAI is a research app for exploring wildfire impact and vegetation recovery.</p>
<h2>Connection check</h2><p>Cloudflare Turnstile checks browser and connection signals to help prevent automated sign-ins. A secure verification cookie lasts up to one hour. It does not give access to your account.</p><h2>Signing in</h2><p>Google sends an identity credential. We check its signature, account ID and verified email, and use the part of the email before @ as your display name. With GitHub, we use your public account ID and username. We use this information to identify your account and control access. We do not request access to Gmail messages or private repositories.</p>
<h2>Storage and deletion</h2><p>A secure session cookie holds a signed account ID and display name for up to one hour. Temporary login cookies expire within ten minutes. Sign out from the account menu to remove the session. Saved sites and preferences stay in your browser. Clear site data to remove local records. FireLensAI has no account database.</p>
<h2>Website performance</h2><p>On the signed-in home page, Cloudflare Web Analytics measures visits and loading speed. Your browser sends page and performance information to Cloudflare. We do not attach account details, images or analysis results. We skip this measurement when your browser signals Global Privacy Control or Do Not Track.</p>
<h2>Services and contact</h2><p>Vercel hosts the app. Your browser contacts Google for its sign-in button and your chosen provider for login. Hosting and external data services may receive connection information such as IP addresses and request times. We do not sell account information or use it to train wildfire models.</p>
<p>For privacy and account questions contact <a href="mailto:patelaman4747pcsafe@gmail.com">patelaman4747pcsafe@gmail.com</a>.</p></html>`
