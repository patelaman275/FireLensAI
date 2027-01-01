// Inverse orthographic projection of the bundled Natural Earth polygons.
const orbit6=(()=>{
 const rad=Math.PI/180, tau=2*Math.PI, motion=matchMedia('(prefers-reduced-motion: reduce)')
 let tex,lat=0,lon=0,last=-1,frame,watch,paused=false
 function texture(){
  const c=document.createElement('canvas'),w=c.width=2048,h=c.height=1024,g=c.getContext('2d')
  for(const f of land.features)for(const poly of f.geometry.coordinates){
   g.beginPath()
   for(const ring of poly){
    // Unwrap Fiji and Siberia at the date line, then draw both edge copies.
    let prev=ring[0][0]
    const pts=ring.map(([x,y])=>{
     while(x-prev>180)x-=360
     while(x-prev< -180)x+=360
     prev=x
     return [(x+180)*w/360,(90-y)*h/180]
    })
    if(Math.abs(prev-ring[0][0])>350)pts.push([w,h],[0,h])
    for(const shift of [-w,0,w]){
     pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+shift,y))
     g.closePath()
    }
    g.closePath()
   }
   g.fillStyle='#60c9ab';g.fill('evenodd');g.strokeStyle='#cffff1';g.lineWidth=1.8;g.stroke()
  }
  return g.getImageData(0,0,w,h).data
 }
 const paths=['M9 5v14m6-14v14','M7 4l12 8-12 8Z','M3 12h5m8 0h5M12 3v5m0 8v5M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0','M5 12h14M12 5v14','M5 12h14']
 return function(){
  cancelAnimationFrame(frame);watch?.disconnect()
  if(![14,11,17].includes(page))return
  let i=+document.querySelector('#pick5 select[aria-label=Location]').value
  const [country,kind,,label]=records5[i],loc=Object.values(india.sites)[i-40]
  const [a,b]=i<40?[+s.latitude,+s.longitude]:i<48?[+loc.lat,+loc.lon]:[registry[i-48][3],registry[i-48][2]]
  const panel=document.createElement('section')
  panel.className='orbit6'
  if(page===14){
   const old=el('app').querySelector('.section3')
   panel.append(...old.children);old.replaceWith(panel)
  }else{
   panel.innerHTML='<div><small>'+kind+' · '+country+'</small><h2>'+escape3(label)+'</h2><span>'+a.toFixed(4)+'°, '+b.toFixed(4)+'°</span></div>'
   el('app').prepend(panel)
  }
  panel.insertAdjacentHTML('beforeend','<div class=sky6><canvas width=420 height=420 tabindex=0 aria-label="Globe centred on '+country+'. Drag or use arrow keys to rotate. Press Home to return."></canvas><div class=tools6>'+['Pause motion','Recenter globe','Zoom in','Zoom out'].map((v,j)=>'<button aria-label="'+v+'" title="'+v+'">'+icon3(paths[[0,2,3,4][j]])+'</button>').join('')+'</div></div>')
  if(page===14)panel.querySelectorAll('.row button').forEach((btn,j)=>btn.insertAdjacentHTML('afterbegin',icon3(icons3[j?5:12])))
  const c=panel.querySelector('canvas'),g=c.getContext('2d'),buttons=panel.querySelectorAll('.tools6 button')
  tex??=texture()
  let zoom=1,drag,visible=true,start=performance.now(),fromA=last<0?a-12:lat,fromB=last<0?b-70:lon
  let duration=last===i?0:1100;last=i
  function paint(r){
   const n=c.width,m=n/2,img=g.createImageData(n,n),out=img.data
   const sl=Math.sin(lat*rad),cl=Math.cos(lat*rad)
   for(let y=0;y<n;y++){
    const v=(m-y)/r
    for(let x=0;x<n;x++){
     const u=(x-m)/r,z2=1-u*u-v*v
     if(z2<0)continue
     const z=Math.sqrt(z2),L=Math.asin(Math.min(1,Math.max(-1,v*cl+z*sl))),P=Math.atan2(u,z*cl-v*sl)+lon*rad
     const ix=Math.floor(1024+P*2048/tau)&2047,iy=Math.min(1023,Math.floor(512-L*2048/tau))
     const t=4*(iy*2048+ix),k=4*(y*n+x),land=tex[t+3]/255
     const light=.23+.77*Math.max(0,.78*z+.44*v-.46*u),rim=(1-z)**3
     const grid=Math.abs(Math.sin(L*12))<.033||Math.abs(Math.sin(P*12))<.033?13:0
     out[k]=(10+tex[t]*land)*light+75*rim+grid
     out[k+1]=(66+(tex[t+1]-66)*land)*light+181*rim+grid
     out[k+2]=(107+(tex[t+2]-107)*land)*light+230*rim+grid
     out[k+3]=255
    }
   }
   g.putImageData(img,0,0)
   function dot(y,x,active){
    const l=y*rad,d=(x-lon)*rad,h=Math.cos(l)*Math.cos(d)
    if(sl*Math.sin(l)+cl*h<=0)return
    const X=m+r*Math.cos(l)*Math.sin(d),Y=m-r*(cl*Math.sin(l)-sl*h)
    for(const [size,color] of active?[[24,'#ffa85555'],[14,'#fff'],[10,'#f8752b']]:[[3,'#efffffcc']]){
     g.beginPath();g.arc(X,Y,size,0,tau);g.fillStyle=color;g.fill()
    }
   }
   for(const site of sites)dot(site.latitude,site.longitude,false)
   for(const site of Object.values(india.sites))dot(site.lat,site.lon,false)
   dot(a,b,true)
  }
  let prev=0
  function tick(now){
   if(!visible||!panel.isConnected)return
   const moving=!lite8&&!motion.matches&&!paused&&!drag
   if(now-prev>=40||!moving){
    prev=now
    const t=duration&&moving?Math.min(1,(now-start)/duration):1,e=t*t*(3-2*t)
    if(duration){
     lat=fromA+(a-fromA)*e;lon=fromB+(((b-fromB)%360+540)%360-180)*e
     if(t===1){duration=0;lat=a;lon=b}
    }
    paint(202*zoom*(1-.24*Math.sin(Math.PI*t)))
   }
   if(duration)frame=requestAnimationFrame(tick)
  }
  function refresh(){
   cancelAnimationFrame(frame);prev=-100;frame=requestAnimationFrame(tick)
   panel.classList.toggle('still6',lite8||paused||motion.matches)
   const btn=buttons[0];btn.hidden=motion.matches
   btn.innerHTML=icon3(paths[+paused]);btn.title=paused?'Resume motion':'Pause motion';btn.setAttribute('aria-label',btn.title)
  }
  function reset(){fromA=lat;fromB=lon;start=performance.now();duration=700;zoom=1;refresh()}
  buttons[0].onclick=()=>{paused=!paused;refresh()};buttons[1].onclick=reset
  buttons[2].onclick=()=>{zoom=Math.min(2.5,zoom+.3);refresh()}
  buttons[3].onclick=()=>{zoom=Math.max(.7,zoom-.3);refresh()}
  function rotate(dx,dy){duration=0;lon=(lon-dx/zoom)%360;lat=Math.max(-89,Math.min(89,lat+dy/zoom));refresh()}
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=e}
  c.onpointermove=e=>{if(drag){rotate((e.clientX-drag.clientX)*.55,(e.clientY-drag.clientY)*.55);drag=e}}
  c.onlostpointercapture=()=>drag=null
  c.onkeydown=e=>{
   if(e.key==='Home'){e.preventDefault();reset()}
   const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key]
   if(d){e.preventDefault();rotate(...d)}
  }
  watch=new IntersectionObserver(([v])=>{visible=v.isIntersecting;if(visible)refresh()});watch.observe(panel)
  refresh()
 }
})()
