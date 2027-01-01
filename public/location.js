 
let user5=null,timer5
const records5=[
 ...sites.map((v,i)=>[v.country,'Forecasts',i,`${v.event_source==='FIRMS_cluster'?places4[v.event_id][0]:v.event_source+' Fire'} · ${places4[v.event_id][1]} · ${v.event_id.slice(-3)}`]),
 ...Object.values(india.sites).map((v,i)=>['India','India study',i,places4[v.id][0]+' · '+places4[v.id][1]]),
 ...registry.map(([k,n,x,y,d,c],i)=>[c.replaceAll('_',' '),c==='USA'?'Fire maps':'Heat detections',i,`${c==='USA'?n:places4[k][0]} · ${places4[k][1]} · ${d}`])]
const countries5=[...new Set(records5.map(r=>r[0]))].sort()
function location5(){
 let type=page===17?2:page===11?1:0,index=type===2?entry3:type===1?indiaIndex:page===6?fire:sites.indexOf(s)
 let current=type===2?48+index:type===1?40+index:index
 let country=records5[current][0],group=records5.map((r,i)=>({...r,i})).filter(r=>r[0]===country)
 let options=[...new Set(group.map(v=>v[1]))].map(k=>`<optgroup label="${k}">${group.filter(v=>v[1]===k).sort((a,b)=>a[3].localeCompare(b[3])).map(v=>`<option value="${v.i}" ${current===v.i?'selected':''}>${clean4(v[3])}</option>`).join('')}</optgroup>`).join('')
 el('pick5').innerHTML=`<label><span>Country</span><select aria-label="Country" onchange="country5(this.value)">${countries5.map(c=>`<option ${country===c?'selected':''}>${c}</option>`).join('')}</select></label><label><span>Location · ${group.length} records</span><select aria-label="Location" onchange="choose5(+this.value)">${options}</select></label><div class="chip5"><i></i>${records5[current][1]}</div><button class="arrow5" aria-label="Previous location" onclick="move5(-1)">‹</button><button class="arrow5" aria-label="Next location" onclick="move5(1)">›</button>`
 el('pick5').hidden=![0,5,6,9,10,11,14,15,16,17,19,20,21].includes(page)
}
function country5(c){choose5(records5.findIndex(r=>r[0]===c))}
function move5(step){
 const list=el('pick5').querySelector('[aria-label="Location"]')
 choose5(+list.options[(list.selectedIndex+step+list.length)%list.length].value)
}
function choose5(v){
 if(!records5[v])return
 grid=selected3=-1;tick=0;filterValue3=''
 if(v>=48){entry3=v-48;page=17}
 else if(v>=40){indiaIndex=v-40;page=11}
 else{
 s=sites[v]
 if(page===8){
  page=0;mode='RGB';right=1;model=4
  remember8(v)
 }else if(page===6&&v>=35)fire=v
 else if([6,11,17].includes(page))page=14
 }
 render()
}
function saved5(){return user5?'firelens.saved.'+user5.uid:'firelens.saved'}
function profile5(user){
 user5=user;clearTimeout(timer5)
 if(user)timer5=setTimeout(()=>{profile5(null);if(page===14)render()},Math.max(0,user.expires*1000-Date.now()))
 status5();if(page===14&&el('left3'))render()
}
async function api5(query='',payload=null){
 const r=await fetch('/api/account'+query,{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(12000),...(payload?{method:'POST',headers:{'Content-Type':'application/json','X-FireLens':'account'},body:JSON.stringify(payload)}:{})})
 if(!r.ok)throw Error('Sign-in failed')
 return r.json()
}
let github40Enabled=false,configured5=false,webKey5=''
function status5(){
 const account=el('account5')
 const parts=(user5?.name||user5?.login||user5?.email||'').split('@')[0].split(/[._+\s-]+/).filter(Boolean)
 const initials=parts.length>1?parts[0][0]+parts.at(-1)[0]:parts[0]?.slice(0,2)
 account.classList.toggle('avatar',!!user5)
 account.textContent=user5?(initials||'FL').toUpperCase():configured5?'Sign in':'Guest mode'
 account.title=user5?'My account':github40Enabled?'Sign in with GitHub':configured5?'Sign in with email':'About guest access'
 account.setAttribute('aria-label',user5?'My account':account.textContent)
}
async function login5(){
 const d=el('auth5'),msg=el('notice5'),g=el('google5')
 d.showModal();g.replaceChildren()
 if(user5){
  el('heading5').textContent='Your account'
  msg.textContent='Signed in as '+(user5.login||user5.email)+'. Saved locations stay in this browser.'
  const b=document.createElement('button');b.textContent='Sign out'
  b.onclick=async()=>{try{await api5('',{logout:true});location.replace('/')}catch{msg.textContent='Reconnect to sign out.'}}
  const dash=document.createElement('button');dash.textContent='My dashboard';dash.onclick=()=>{d.close();Lens.open(3)};g.append(dash,b);return
 }
 if(!configured5){
  el('heading5').textContent='Explore as a guest'
  msg.textContent='Explore the map, compare satellite images and download reports. Your saved locations stay in this browser.'
  return
 }
 if(github40Enabled){
  el('heading5').textContent='Sign in to FireLensAI'
  msg.textContent='Use your GitHub profile to keep your saved locations separate on this browser. You can also explore as a guest.'
  const btn=document.createElement('button')
  btn.className='primary';btn.textContent='Continue with GitHub'
  btn.onclick=()=>{try{sessionStorage.setItem('fl-return',location.hash)}catch{}location.assign('/api/account?login=github')}
  g.append(btn);return
 }
 form5('login')
}
function form5(mode,email=''){
 const msg=el('notice5'),g=el('google5'),signup=mode==='signup',reset=mode==='reset'
 el('heading5').textContent=signup?'Create an account':reset?'Reset your password':'Sign in with email'
 msg.textContent=signup?'Use any email address you can verify.':'Check your inbox for verification or reset links.'
 g.innerHTML='<form id=mail5><label>Email address<input name=email type=email autocomplete=email required maxlength=254></label>'+(reset?'':'<label>Password<input name=password required type=password autocomplete="'+(signup?'new':'current')+'-password" '+(signup?'minlength=10 placeholder="At least 10 characters"':'')+'></label>')+'<button class=primary type=submit>'+(signup?'Create account':reset?'Send reset link':'Sign in')+'</button></form><div class=tabs><button id=other5>'+(signup||reset?'Back to sign in':'Create account')+'</button>'+(signup||reset?'':'<button id=forgot5>Forgot password?</button>')+'</div>'
 const f=el('mail5');f.elements.email.value=email
 el('other5').onclick=()=>form5(signup||reset?'login':'signup',f.elements.email.value)
 if(el('forgot5'))el('forgot5').onclick=()=>form5('reset',f.elements.email.value)
 f.onsubmit=async e=>{
  e.preventDefault()
  const address=f.elements.email.value.trim(),password=f.elements.password?.value
  f.querySelector('button').disabled=true
  msg.textContent='Please wait…'
  try{
   if(reset){
    await provider5('sendOobCode',{requestType:'PASSWORD_RESET',email:address})
    msg.textContent='If an account exists, check your inbox for the reset link.';return
   }
   const auth=await provider5(signup?'signUp':'signInWithPassword',{email:address,password,returnSecureToken:true})
   if(!f.isConnected||!el('auth5').open)return
   const {users}=await provider5('lookup',{idToken:auth.idToken})
   if(users[0]?.emailVerified!==true){
    const send=async()=>{await provider5('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:auth.idToken});form5('login',address);msg.textContent='Open the verification link in your inbox, then sign in again.'}
    if(signup)await send()
    else{
     msg.textContent='Verify your email before signing in.'
     const b=document.createElement('button');b.textContent='Resend verification link';b.onclick=async()=>{b.disabled=true;try{await send()}catch{msg.textContent='Could not send the link. Try again later.'}};g.replaceChildren(b)
    }
    return
   }
   const session=await api5('',{credential:auth.idToken})
   if(!session.user)throw Error()
   profile5(session.user);el('auth5').close()
  }catch{msg.textContent=reset?'Check your inbox or try again later.':signup?'Could not finish signup. Try signing in to resend a verification link.':'Check your email and password and try again.'}
  finally{if(f.elements.password)f.elements.password.value='';f.querySelector('button').disabled=false}
 }
}
async function provider5(action,data){
 const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+action+'?key='+encodeURIComponent(webKey5),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000),referrerPolicy:'origin'})
 if(!r.ok)throw Error('Authentication unavailable')
 return r.json()
}
const signResult40=new URLSearchParams(location.search).get('signin')
if(signResult40){
 try{
 const route=sessionStorage.getItem('fl-return')||''
 sessionStorage.removeItem('fl-return')
 history.replaceState(null,'','/'+(/^#view=\d+(&record=\d+)?$/.test(route)?route:''))
 }catch{}
}
window.addEventListener('load',async()=>{
 el('auth5').onclose=()=>el('google5').replaceChildren()
 if(location.protocol!=='file:')try{let d=await api5();github40Enabled=d.github===true;configured5=!!d.configured;webKey5=d.apiKey||'';if(d.user)profile5(d.user)}catch{}
 status5()
 if(signResult40&&!user5){
  el('heading5').textContent='Sign-in did not finish'
  el('notice5').textContent='You can continue as a guest or close this message and try signing in again.'
  if(!el('auth5').open)el('auth5').showModal()
 }
})
function filter5(){
 document.querySelectorAll('#app tbody tr').forEach((r,i)=>r.hidden=(!!el('cat5').value&&sites[i].country!==el('cat5').value)||!r.textContent.toLowerCase().includes(el('find5').value.toLowerCase()))
}

if(location.hostname==='firelens-srm.vercel.app'){
 let expiryTimer
 async function refreshSession(){
  try{
   const {user}=await api5()
   if(!user||user5&&user.uid!==user5.uid)return location.replace('/')
   profile5(user)
   clearTimeout(expiryTimer)
   expiryTimer=setTimeout(()=>location.replace('/'),Math.max(0,user.expires*1000-Date.now()+1000))
  }catch{location.replace('/')}
 }
 addEventListener('pageshow',refreshSession)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshSession()})
}
