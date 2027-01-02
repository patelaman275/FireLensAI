let earthTarget=null
function earthPage(){
 return `<div id=actions7 role=region aria-label="Explore tools"></div><dialog id=library7></dialog><section id=planet7>
 <canvas id=space7 tabindex="0" aria-label="Earth. Drag to rotate, scroll to zoom or choose a location from the menus."></canvas>
 <div class="glass7 search7"><small>Wildfire atlas</small><h1>Explore Earth</h1>
 <select id=country7 aria-label="Map country"><option value="">All countries · ${records5.length}</option>${countries5.map(c=>'<option>'+c+'</option>').join('')}</select>
 <select id=site7 aria-label="Map location"></select></div>
 <div class="glass7 buttons7">${['Zoom in','Zoom out','Reset view','Pause motion','Full screen'].map((t,i)=>'<button title="'+t+'" aria-label="'+t+'">'+icon3(['M5 12h14M12 5v14','M5 12h14','M3 12h5m8 0h5M12 3v5m0 8v5M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0','M9 5v14m6-14v14','M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5'][i])+'</button>').join('')}</div>
 <div id=info7 class=glass7 aria-live=polite></div>
 </section><p class=credit7>Zoom in for countries, then states and cities. Solid lines show national borders. Dashed lines show regions. Boundaries are approximate · Natural Earth. Earth & clouds · Three.js examples · Simulated clouds</p>${home16()}`
}
async function mountEarth(){
 const root=el('planet7'),c=el('space7'),g=c.getContext('2d'),country=el('country7'),menu=el('site7'),info=el('info7'),btn=root.querySelectorAll('button')
 const points=records5.map(([nation,type,,name],id)=>{
  const indiaSite=Object.values(india.sites)[id-40]
  const [y,x]=id<40?[sites[id].latitude,sites[id].longitude]:id<48?[indiaSite.lat,indiaSite.lon]:[registry[id-48][3],registry[id-48][2]]
  return {id,nation,type,name,y:+y,x:+x}
 })
 let lat=30,lon=-24,zoom=.25,selected=null,hits=[],flight,frame,prev=0,dirty=true,texture,clouds,active=true
 let recent42=[],reports11=[];nasa11(root,items=>{reports11=items;dirty=true})
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),rad=Math.PI/180,drags=new Map()
 let paused=reduce.matches||lite8
 const scene39=spaceScene39(root,c)
 let over39=false
 root.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')over39=true})
 root.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')over39=true})
 root.addEventListener('pointerleave',()=>{over39=false;hovering=null;tip.hidden=true;dirty=true})
 c.addEventListener('pointercancel',e=>drags.delete(e.pointerId))
 const tip=document.createElement('div');tip.id='tip8';tip.hidden=true;root.append(tip)
 const save=document.createElement('button');save.title='Save globe image';save.setAttribute('aria-label',save.title);save.innerHTML=icon3(icons3[12]);save.onclick=()=>png8(c,'earth');btn[0].parentElement.append(save)
 let hovering=null
 c.onpointerleave=()=>{tip.hidden=true;hovering=null;dirty=true}
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 function list(){
  menu.replaceChildren(new Option('Choose a location',''))
  points.filter(p=>!country.value||country.value===p.nation).sort((a,b)=>a.name.localeCompare(b.name)).forEach(p=>menu.add(new Option(p.name+' · '+p.type,p.id)))
 }
 function fly(y,x,z){
  flight={y,x,z,lat,lon,zoom,start:performance.now(),dx:((x-lon)%360+540)%360-180}
  dirty=true
 }
 const updateTools=explorerTools7(root,points,select)
 function select(p,z=3){
  updateTools(p)
  root.closeRecent?.()
  root.querySelector('.fieldPanel')?.remove()
  route16(p)
  clearInterval(playTimer);playTimer=null;tip.hidden=true;hovering=null
  selected=p;selected9=p?.id??null;record9();country.value=p?.nation||'';list();menu.value=p?.id??''
  if(!p){
   info.innerHTML='<strong>48 study sites · 194 inventory records</strong><div><i></i> Recovery studies　<i></i> Fire inventory</div>'
   fly(16,32,1);return
  }
  info.innerHTML='<small>'+escape3(p.nation)+' / '+p.type+'</small><strong>'+escape3(p.name)+'</strong><div>'+p.y.toFixed(4)+'°, '+p.x.toFixed(4)+'°</div><button>Open '+(p.id<40?'forecast':p.id<48?'India study':'fire record')+' →</button>'
  info.querySelector('button').onclick=()=>{
   if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{})
   choose5(p.id)
   scrollTo(0,0)
   // Navigation must work even when the preview is missing or motion is disabled.
   if(!lite8&&!reduce.matches)el('app').querySelector('.map')?.animate?.(
    [{opacity:.65,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],
    {duration:320,easing:'ease-out'})
  }
  card8(p,info)
  // External geographic context only. Dated study imagery stays inside FireLens.
  if(Number.isFinite(p.y)&&Number.isFinite(p.x)&&Math.abs(p.y)<=90&&Math.abs(p.x)<=180){
   const coords=p.y.toFixed(6)+','+p.x.toFixed(6)
   const links=document.createElement('nav')
   links.setAttribute('aria-label','Explore this location in Google')
   links.style.cssText='display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:13px'
   for(const [label,url] of [
    ['Google Earth','https://earth.google.com/web/@'+coords+',0a,12000d,35y,0h,45t,0r'],
    ['Google Maps','https://www.google.com/maps/@?api=1&map_action=map&center='+encodeURIComponent(coords)+'&zoom=13&basemap=satellite']
   ]){
    const link=document.createElement('a')
    link.href=url
    link.target='_blank'
    link.rel='noopener noreferrer'
    link.textContent=label+' ↗'
    link.title='Open '+label+' in a new tab'
    link.style.cssText='color:inherit;text-underline-offset:3px;font-weight:600;padding:5px 0'
    links.append(link)
   }
   info.querySelector('strong + div').after(links)
  }
  Field.card(root,info,p)
  fly(p.y,p.x,z)
 }
 country.onchange=()=>select(points.find(p=>p.nation===country.value))
 menu.onchange=()=>select(menu.value===''?null:points[+menu.value])
 const stopControls=Field.search(root,points,select,items=>{recent42=items;dirty=true},fly)
 select(points[earthTarget]||null);earthTarget=null
 root.openSatellite=()=>Satellite.start({root,points,selected,lat,lon,zoom,select,paused})
 function scale(k){
  zoom=clamp(zoom*k,.84,12);flight=null;dirty=true}
 btn[0].onclick=()=>scale(1.4);btn[1].onclick=()=>scale(1/1.4);btn[2].onclick=()=>select(null)
 function motion(){
  root.classList.toggle('quiet7',paused)
  btn[3].title=paused?'Resume motion':'Pause motion';btn[3].setAttribute('aria-label',btn[3].title)
  btn[3].innerHTML=icon3(paused?'M7 4l12 8-12 8Z':'M9 5v14m6-14v14')
 }
 motion();btn[3].onclick=()=>{paused=!paused;motion();dirty=true}
 btn[4].hidden=!root.requestFullscreen
 btn[4].onclick=()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()
 function rotate(dx,dy){lat=clamp(lat+dy/zoom,-89,89);lon=(lon-dx/zoom)%360;flight=null;dirty=true}
 c.onkeydown=e=>{
  const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key]
  if(d){e.preventDefault();rotate(...d)}
  if(e.key==='+'||e.key==='=')scale(1.3)
  if(e.key==='-')scale(.77)
  if(e.key==='Home')select(null)
 }
 c.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-150,150)*.002))},{passive:false})
 function nearest(e){
  const b=c.getBoundingClientRect()
  let best=e.pointerType==='touch'?15:9,found
  for(const h of hits){const dist=Math.hypot(h.x-e.clientX+b.left,h.y-e.clientY+b.top);if(dist<best){best=dist;found=h.p}}
  return found
 }
 let moved=false,origin
 function gap(){const [a,b]=drags.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drags.set(e.pointerId,e);origin=e;moved=drags.size>1}
 c.onpointermove=e=>{
  const old=drags.get(e.pointerId)
  if(!old){let p=nearest(e);c.style.cursor=p?'pointer':'grab';if(hovering!==p){
   hovering=p;dirty=true;tip.hidden=!p
   if(p){tip.innerHTML='<b>'+escape3(p.name)+'</b>';if(p.id<48){const im=new Image();tip.append(im);preview8(p,im)}}
   }tip.style.left=Math.min(c.clientWidth-175,e.offsetX+16)+'px';tip.style.top=Math.max(0,e.offsetY-120)+'px';return}
  if(drags.size===2){const d=gap();drags.set(e.pointerId,e);if(d)scale(gap()/d);return}
  if(Math.hypot(origin.clientX-e.clientX,origin.clientY-e.clientY)>4)moved=true
  if(moved)rotate((e.clientX-old.clientX)*.26,(e.clientY-old.clientY)*.26)
  drags.set(e.pointerId,e)
 }
 c.onpointerup=e=>{dirty=true;const p=nearest(e);if(!moved&&p){if(p.firms){tip.hidden=false;tip.textContent=p.name;tip.style.left=Math.max(0,Math.min(c.clientWidth-175,e.offsetX+8))+'px';tip.style.top=Math.max(0,e.offsetY-95)+'px'}else if(p.cluster)fly(p.y,p.x,Math.min(12,zoom*2.8));else select(p,Math.max(3,zoom))};drags.delete(e.pointerId)}
 c.onlostpointercapture=e=>drags.delete(e.pointerId)
 const observer=new ResizeObserver(()=>dirty=true),visible=new IntersectionObserver(([v])=>active=v.isIntersecting)
 observer.observe(root);visible.observe(root)
 mapInstance={remove(){stopControls();root.stopSatellite?.();cancelAnimationFrame(frame);observer.disconnect();visible.disconnect()}}
 // Decode in a separate canvas so that the same texture works from a local file.
 async function pixels(src){
  const im=new Image();im.src=src;await im.decode()
  const t=document.createElement('canvas');t.width=2048;t.height=1024
  const ctx=t.getContext('2d');ctx.drawImage(im,0,0,2048,1024)
  return ctx.getImageData(0,0,2048,1024).data
 }
 ;[texture,clouds]=await Promise.all(earthAssets.map(pixels))
 if(!root.isConnected)return
 let borders=true
 const layers=document.createElement('button')
 layers.id='layers17';layers.textContent='Borders & names';layers.setAttribute('aria-pressed','true')
 layers.onclick=()=>{borders=!borders;layers.setAttribute('aria-pressed',String(borders));dirty=true}
 root.querySelector('.search7').append(layers)
 prepare17().then(()=>{dirty=true}).catch(()=>{layers.textContent='Borders unavailable';layers.disabled=true})
 if(!selected&&!paused&&!Field.entered){flight.zoom=.21;flight.intro=true;Field.entered=true}
 let drift=0
 function paint(moving){
  const w=c.clientWidth,h=c.clientHeight,ratio=Math.min(moving?Math.min(lite8?.65:1,Math.sqrt(230000/(w*h))):1.55,1380/w,1280/h)
  c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)
  const W=c.width,H=c.height,X=W*(w>740?.58:.5),Y=H*(w>740?.5:selected?.49:.595),R=Math.min(W*.46,H*.46,w<=740&&!selected?H*.238:H)*zoom
  scene39.layout(X/ratio,Y/ratio,R/ratio,zoom)
  const now=new Date(),sunLon=Math.PI*(1-now.getUTCHours()/12-now.getUTCMinutes()/720),decl=.409*Math.sin((now-Date.UTC(now.getUTCFullYear(),2,20))/5022500000)
  const sunX=Math.cos(decl)*Math.sin(sunLon-lon*rad),sunZ=Math.cos(decl)*Math.cos(sunLon-lon*rad)
  const sl=Math.sin(lat*rad),cl=Math.cos(lat*rad),img=g.createImageData(W,H),out=img.data
  const sunY=Math.sin(decl)*cl-sunZ*sl,sunFront=Math.sin(decl)*sl+sunZ*cl
  for(let y=0;y<H;y++){
   const v=(Y-y)/R;if(Math.abs(v)>1)continue
   const edge=R*Math.sqrt(1-v*v)
   for(let x=Math.max(0,Math.ceil(X-edge));x<Math.min(W,X+edge);x++){
    const u=(x-X)/R,z=Math.sqrt(Math.max(0,1-u*u-v*v))
    const ix=Math.floor(1024+(Math.atan2(u,z*cl-v*sl)+lon*rad)*1024/Math.PI)&2047
    const iy=clamp(Math.floor(512-Math.asin(clamp(v*cl+z*sl,-1,1))*1024/Math.PI),0,1023)
    const t=4*(iy*2048+ix),k=4*(y*W+x)
    // Interpolate across the longitude seam. Two altitudes drift at different speeds.
    const row=iy*2048,wind=ix+drift*(.65+.35*z),col=Math.floor(wind),f=wind-col
    const opacity=(clouds[4*(row+(col&2047))+3]*(1-f)+clouds[4*(row+((col+1)&2047))+3]*f)/255
    const wisps=clouds[4*(row+((ix+Math.floor(drift*.43)+9)&2047))+3]/255
    const a=Math.min(.97,opacity*.92+wisps*.15)
    const shade=1-.27*clouds[4*(Math.max(0,row-2048)+((col-3)&2047))+3]/255
    const light=Field.solar ? .38+.7*clamp((sunX*u+sunY*v+sunFront*z+.13)*2.8,0,1):.22+.87*clamp((.84*z+.35*v-.52*u+.09)*1.25,0,1),rim=(1-z)**3
    for(let j=0;j<3;j++)out[k+j]=((texture[t+j]*shade*(1-a)+(237+6*j)*a)+z*(j*11+5))*light+rim*(47+j*55)
    out[k+3]=255
   }
  }
  g.putImageData(img,0,0)
  const halo=g.createRadialGradient(X,Y,R*.99,X,Y,R*1.065)
  halo.addColorStop(0,'#8dcfff00');halo.addColorStop(.12,'#8dcfff88');halo.addColorStop(.22,'#4d9fff44');halo.addColorStop(1,'#4488ff00')
  g.fillStyle=halo;g.fillRect(0,0,W,H)
  if(borders)overlay17(g,root,lon*rad,sl,cl,X,Y,R,ratio,zoom,[],true)
  hits=[];const bins=new Map()
  function pin(p){
   const l=p.y*rad,d=(p.x-lon)*rad,q=Math.cos(l)*Math.cos(d)
   if(sl*Math.sin(l)+cl*q<=0)return
   const x=X+R*Math.cos(l)*Math.sin(d),y=Y-R*(cl*Math.sin(l)-sl*q)
   if(x<0||x>W||y<0||y>H)return
   if(p.firms){hits.push({p,x:x/ratio,y:y/ratio});g.fillStyle=contrast8?'#ffed59':'#ff607b';g.beginPath();g.moveTo(x,y-5*ratio);g.lineTo(x-4*ratio,y+3*ratio);g.lineTo(x+4*ratio,y+3*ratio);g.closePath();g.fill();return}
   if(p.time){g.beginPath();g.arc(x,y,7*ratio,0,7);g.strokeStyle="#ff5466";g.lineWidth=2*ratio;g.stroke();return}
   if(p!==selected&&zoom<9){
    const k=bins.size
    for(const bin of bins.values())if(Math.hypot(x-bin.x,y-bin.y)<25*ratio){bin.count++;if(p.id<48)bin.studies++;return}
    bins.set(k,{x,y,p,count:1,studies:p.id<48?1:0})
   }
   hits.push({p,x:x/ratio,y:y/ratio})
   g.beginPath();g.arc(x,y,(p===selected?7:4)*ratio,0,7)
   g.fillStyle=p.id<48?(contrast8?'#56c5ff':'#4FF0B7'):'#FF7A3D';g.fill();g.strokeStyle=p===selected?'white':'#102335';g.lineWidth=ratio*(p===selected?2:1);g.stroke()
   if(p===selected){
    g.beginPath();g.arc(x,y,13*ratio,0,7);g.strokeStyle='#fff';g.stroke()
   }
  }
  points.forEach(p=>{if(p!==selected)pin(p)})
  for(const v of bins.values())if(v.count>1){
   const h=hits.find(h=>h.p===v.p)
   h.p={...v.p,cluster:true,id:999,name:v.count+' locations · click to zoom'}
   const start=-Math.PI/2,split=start+2*Math.PI*v.studies/v.count
   g.beginPath();g.arc(v.x,v.y,12*ratio,0,7);g.fillStyle='#091727';g.fill()
   g.lineWidth=2.5*ratio
   for(const [from,to,color] of [[start,split,contrast8?'#56c5ff':'#4FF0B7'],[split,start+2*Math.PI,'#FF7A3D']]){
    if(to<=from)continue
    g.beginPath();g.arc(v.x,v.y,12*ratio,from,to);g.strokeStyle=color;g.stroke()
   }
   g.fillStyle='white';g.font='bold '+13*ratio+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(v.count,v.x,v.y)
  }
  if(hovering){
   const hot=hits.find(h=>h.p===hovering||(h.p.x===hovering.x&&h.p.y===hovering.y))
   if(hot){
    g.beginPath();g.arc(hot.x*ratio,hot.y*ratio,(hovering.cluster?17:11)*ratio,0,2*Math.PI)
    g.save();g.shadowBlur=12*ratio;g.shadowColor=hovering.id<48?'#4FF0B7':'#FF7A3D';g.fillStyle=g.shadowColor;g.globalAlpha=.36;g.fill();g.restore()
   }
  }
  if(borders)overlay17(g,root,lon*rad,sl,cl,X,Y,R,ratio,zoom,hits)
  recent42.forEach(pin);reports11.forEach(pin)
  if(selected)pin(selected)
 }
 function tick(now){
  if(!root.isConnected)return
  if(reduce.matches&&!paused){paused=true;motion();dirty=true}
  const idle39=!paused&&!drags.size&&!over39&&!selected&&zoom<=1&&!c.matches(':focus-visible')
  if(root.dataset.refresh){paused=lite8||reduce.matches;motion();dirty=true;delete root.dataset.refresh}
  if(active&&!root.stopSatellite&&!document.hidden&&(dirty||flight||idle39||(!paused&&!document.hidden&&now-prev>170))&&(dirty||now-prev>(flight?15:selected||zoom>1?200:95))){
   const dt=Math.min(120,now-prev);prev=now
   if(flight){
    const f=flight,t=paused||reduce.matches?1:clamp((now-f.start)/1200,0,1),e=t*t*t*(10+t*(-15+6*t))
    lon=f.lon+f.dx*e;lat=f.lat+(f.y-f.lat)*e
    zoom=f.zoom+(f.z-f.zoom)*e-(f.intro?0:1)*Math.sin(t*Math.PI)*(Math.min(f.zoom,f.z)-.85)
    if(t===1)flight=null
   }else if(!paused&&!drags.size){if(idle39)lon+=dt*.00085;drift+=dt*.0035}
   paint(!!flight||drags.size>0);dirty=false
  }

  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}

// Static star field behind the interactive Earth.
function spaceScene39(root,earth){
 function surface(id){
  const v=document.createElement('canvas');v.id=id;v.setAttribute('aria-hidden','true');earth.before(v);return v
 }
 const sky=surface('stars39'),bg=sky.getContext('2d')
 const turn=Math.PI*2
 let X,Y,R,w,h,last=''
 function layout(x,y,r,z){
  w=earth.clientWidth;h=earth.clientHeight;X=x;Y=y;R=r
  const fade=Math.max(0,Math.min(1,(1.32-z)/.32))
  const key=[w,h,fade.toFixed(2),r.toFixed(0),y.toFixed(0)].join()
  if(key===last||!w||!h)return
  last=key
  const d=Math.min(1.6,devicePixelRatio||1)
  sky.width=w*d;sky.height=h*d;bg.scale(d,d)

  if(!fade)return
  bg.globalAlpha=fade
  let seed=7125
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function haze(px,py,size,tint){
   const gradient=bg.createRadialGradient(px,py,0,px,py,size)
   gradient.addColorStop(0,tint);gradient.addColorStop(1,'transparent')
   bg.fillStyle=gradient;bg.fillRect(px-size,py-size,size*2,size*2)
  }
  {
   haze(X,Y,R*1.6,'#215dbd99');haze(w*.97,h*.12,h*.58,'#36457550')
   haze(w*.18,h*.93,h*.58,'#10768034')
  }
  for(let i=0;i<Math.min(w<700?140:850,w*h/950);i++){
   const px=rand()*w,py=rand()*h,b=rand()**4
   bg.globalAlpha=fade*(.2+.75*b)
   bg.fillStyle=i%7?'#b5d6ff':'#fff3d9'
   bg.beginPath();bg.arc(px,py,.26+b*.85,0,turn);bg.fill()
   if(b>.955)haze(px,py,5,'#a2d7ff90')
  }
  bg.globalAlpha=fade
 }
 return {layout}
}

// Use the same bookmark keys as the analysis page. Other record types get stable namespaced IDs.
function explorerTools7(root,points,select){
 const bar=el('actions7'),dialog=el('library7')
 const key=p=>p.id<40?sites[p.id].event_id:p.id<48?'india:'+Object.keys(india.sites)[p.id-40]:'inventory:'+registry[p.id-48][0]
 const label=p=>p.name+' · '+p.nation
 let current=null
 function saved(){
  try{const list=JSON.parse(localStorage.getItem(saved5())||'[]');return Array.isArray(list)?list:[]}catch{return []}
 }
 function button(host,text,click,primary=false){
  const b=document.createElement('button')
  b.type='button';b.textContent=text;b.onclick=click
  if(primary)b.className='go7'
  host.append(b);return b
 }
 function jump(p){
  if(dialog.open)dialog.close()
  select(p)
  bar.scrollIntoView({block:'nearest'})
 }
 function toggle(p){
  const k=key(p),list=saved()
  try{localStorage.setItem(saved5(),JSON.stringify(list.includes(k)?list.filter(id=>id!==k):[k,...list]))}
  catch{(dialog.open?dialog:bar).insertAdjacentHTML('beforeend','<p role=status>Enable browser storage to save places.</p>');return false}
  update(current);return true
 }
 function panel(title){
  dialog.replaceChildren()
  const head=document.createElement('div');head.className='line7'
  const h=document.createElement('h2');h.textContent=title;head.append(h)
  button(head,'Close ×',()=>dialog.close());dialog.append(head)
  dialog.setAttribute('aria-label',title)
  if(!dialog.open)dialog.showModal()
 }
 function library(){
  panel('Saved places')
  const ids=saved(),list=ids.map(id=>points.find(p=>key(p)===id)).filter(Boolean)
  dialog.insertAdjacentHTML('beforeend','<p>Saved in this browser. Select a place to return to its map.</p>')
  if(!list.length){
   dialog.insertAdjacentHTML('beforeend','<p>Choose a location and select “Save place” to keep it here.</p>')
   button(dialog,'Find a place',()=>{dialog.close();el('lookup42').focus()},true)
  }
  for(const p of list){
   const row=document.createElement('div');row.className='line7'
   button(row,label(p),()=>jump(p))
   button(row,'Remove',()=>{if(toggle(p))library()}).setAttribute('aria-label','Remove '+label(p))
   dialog.append(row)
  }
 }
 function compare(){
  panel('Compare recovery')
  dialog.insertAdjacentHTML('beforeend','<p>How much lost greenness returned? Choose two of the 40 sites with three years of observations.</p><div class="pair7"></div><div class="results7" aria-live="polite"></div>')
  const pair=dialog.querySelector('.pair7'),result=dialog.querySelector('.results7')
  const first=current&&current.id<40?current.id:29
  const second=points.find(p=>p.id<40&&p.id!==first&&saved().includes(key(p)))?.id??(first===24?29:24)
  const menus=[first,second].map((id,j)=>{
   const menu=document.createElement('select');menu.setAttribute('aria-label','Study '+(j+1))
   for(const p of points.slice(0,40).sort((a,b)=>label(a).localeCompare(label(b))))menu.add(new Option(label(p),p.id))
   menu.value=id;menu.onchange=draw;pair.append(menu);return menu
  })
  function draw(){
   const ids=menus.map(m=>Number(m.value))
   result.replaceChildren()
   if(ids[0]===ids[1]){result.textContent='Choose two different sites.';return}
   const data=ids.map(i=>Lens.study(sites[i]))
   const table=document.createElement('table')
   function row(values,tag='td'){
    const tr=table.insertRow()
    for(const value of values){const cell=document.createElement(tag);cell.textContent=value;tr.append(cell)}
   }
   row(['Metric',...ids.map(i=>points[i].name.split(' · ')[0])],'th')
   row(['Post-fire image year',...ids.map(i=>sites[i].obs[1][0].slice(0,4))])
   row(['Matched squares',...data.map(d=>d.group.length)])
   for(let y=0;y<3;y++)row(['Year '+(y+1),...data.map(d=>{
    const n=d.years[y].gain
    return Number.isFinite(n)?Math.round(n*100)+'%':'No data'
   })])
   result.append(table)
   const links=document.createElement('div');links.className='pair7'
   for(const id of ids)button(links,'Explore '+points[id].name.split(' · ')[0],()=>jump(points[id]))
   result.append(links)
   result.insertAdjacentHTML('beforeend','<p>100% means greenness returned to its pre-fire level. Above 100% means the site was greener than before the fire. Negative values mean further loss. Only squares that lost at least 0.10 greenness units and had readings in all three years are included. Green cover alone cannot confirm forest recovery.</p>')
  }
  draw()
 }
 function update(p){
  current=p
  const ids=saved()
  bar.replaceChildren()
  const copy=document.createElement('div');copy.className='context7'
  const title=document.createElement('strong'),detail=document.createElement('span')
  title.textContent=p?label(p):'Explore wildfire recovery'
  detail.textContent=!p?'Search for a location or zoom in to explore satellite imagery.':p.id<40?'Compare satellite images and track three years of regrowth.':p.id<48?'India study · Explore satellite observations and model results.':'Historical fire record · Recovery estimates unavailable.'
  copy.append(title,detail);bar.append(copy)
  button(bar,'3D satellite',()=>root.openSatellite(),true)
  if(p){
   if(p.id<40)button(bar,'Before & after',()=>Field.open(p.id,0),true)
   else button(bar,'Open record',()=>choose5(p.id),true)
   button(bar,'Ask FireLens',()=>Field.open(p.id,3))
   const active=ids.includes(key(p))
   button(bar,active?'★ Saved':'☆ Save place',()=>toggle(p)).setAttribute('aria-pressed',String(active))
  }
  if(!p||p.id<40)button(bar,'Compare sites',compare)
  button(bar,'Saved ('+ids.length+')',library)
 }
 return update
}
