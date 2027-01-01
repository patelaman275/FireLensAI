// Project geographic coordinates onto the same sphere as the Earth texture.
let geography17
async function prepare17(){
 if(geography17)return
 const bytes=Uint8Array.from(atob(window.atlas17.join('')),x=>x.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 const data=await new Response(stream).json()
 function xyz(x,y){
  const a=x*Math.PI/18000,b=y*Math.PI/18000
  return [Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)]
 }
 geography17=data.map((layer,k)=>layer.map(row=>{
  if(k>=2)return [row[0],row[1],...xyz(row[2],row[3])]
  const pts=new Float32Array(row.length*1.5)
  for(let i=0;i<row.length;i+=2)pts.set(xyz(row[i],row[i+1]),i*1.5)
  return pts
 }))
}
function overlay17(g,root,lon,sl,cl,X,Y,R,ratio,zoom,hits,linesOnly){
 if(!geography17||zoom<1.09)return
 const ca=Math.cos(lon),sa=Math.sin(lon),W=g.canvas.width,H=g.canvas.height
 const [countries,states,names,regions,cities]=geography17
 const blocked=hits.map(h=>[h.x*ratio,h.y*ratio,15*ratio,15*ratio])
 const rect=root.getBoundingClientRect()
 for(const panel of root.querySelectorAll('.glass7')){
  const b=panel.getBoundingClientRect()
  blocked.push([(b.left-rect.left+b.width/2)*ratio,(b.top-rect.top+b.height/2)*ratio,b.width*ratio/2,b.height*ratio/2])
 }
 g.save()
 g.beginPath();g.arc(X,Y,R,0,Math.PI*2);g.clip()
 g.lineJoin='round'
 function lines(layer,state){
  g.beginPath()
  for(const pts of layer){
   let drawing=false
   for(let i=0;i<pts.length;i+=3){
    const a=pts[i],b=pts[i+1],v=pts[i+2],q=a*ca+b*sa
    if(v*sl+q*cl<.025){drawing=false;continue}
    const x=X+R*(b*ca-a*sa),y=Y-R*(v*cl-q*sl)
    if(drawing)g.lineTo(x,y);else g.moveTo(x,y)
    drawing=true
   }
  }
  g.setLineDash(state?[4*ratio,3*ratio]:[])
  g.lineWidth=(state?1.9:2.5)*ratio;g.strokeStyle='#07182580';g.stroke()
  g.lineWidth=(state?.95:1.25)*ratio;g.strokeStyle=state?'#ffedbec4':'#fffef5e0';g.stroke()
 }
 if(linesOnly){
  if(zoom>=2.25)lines(states,true)
  lines(countries,false);g.restore();return
 }
 g.setLineDash([]);g.textAlign='center';g.textBaseline='middle'
 function labels(layer,kind,limit){
  const size=(kind===0?14:kind===1?12:11)*ratio
  g.font=(kind===0?'700 ':'600 ')+size+'px system-ui'
  for(const [rank,text,a,b,v] of layer){
   if(rank>limit)break
   const q=a*ca+b*sa
   if(v*sl+q*cl<.34)continue
   const x=X+R*(b*ca-a*sa),y=Y-R*(v*cl-q*sl)
   if(x<0||x>W||y<size||y>H-size)continue
   const label=kind===0?text.toUpperCase():text
   const dx=g.measureText(label).width/2+9*ratio,dy=size*.97
   if(x<dx||x>W-dx||Math.hypot(Math.abs(x-X)+dx,Math.abs(y-Y)+dy)>R)continue
   if(blocked.some(([u,w,l,h])=>Math.abs(x-u)<dx+l&&Math.abs(y-w)<dy+h))continue
   blocked.push([x,y,dx,dy])
   g.lineWidth=3*ratio;g.strokeStyle='#071b2cee';g.fillStyle=kind===1?'#ffe5ab':'#fff'
   g.strokeText(label,x,y);g.fillText(label,x,y)
   if(kind===2){g.beginPath();g.arc(x-dx+4*ratio,y,2.6*ratio,0,7);g.stroke();g.fill()}
  }
 }
 labels(names,0,zoom*2.1+.8)
 if(zoom>=2.25)labels(regions,1,zoom+4)
 if(zoom>=4)labels(cities,2,zoom>=7?0:-400000)
 g.restore()
}
// A perspective-projected moving terrain mesh behind the light interface.
function terrain17(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 document.querySelector('.sky10').append(canvas)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let time=0,last=0,still=false,night
 const stars=Array.from({length:190},(_,i)=>[Math.sin(i*538.2)*1.3,Math.cos(i*47.63)*1.2,(i*.618034)%1])
 function frame(now){
  if(document.hidden){still=false;return}
  const paused=reduce.matches||document.body.classList.contains('lite8')||!!document.querySelector('#planet7.quiet7')
  const dark=document.body.classList.contains('night')
  canvas.parentNode.classList.toggle('frozen19',paused)
  if(still&&paused&&dark===night&&canvas.width===innerWidth&&canvas.height===innerHeight)return
  if(!paused)time+=Math.min(120,now-last)*.00012
  last=now;still=paused;night=dark
  const w=innerWidth,h=innerHeight
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  else ctx.clearRect(0,0,w,h)
  if(dark){
   for(let j=0;j<(w<700?60:stars.length);j++){
    const [x,y,seed]=stars[j]
    const z=(seed+time*.045)%1,scale=.42/(1.3-z)
    const px=w*(.5+x*scale),py=h*(.42+y*scale)
    if(px<0||px>w||py<0||py>h)continue
    ctx.globalAlpha=Math.sin(Math.PI*z)*(.25+z*.48)
    ctx.fillStyle=seed>.48?'#adf9ee':'#92caff'
    ctx.beginPath();ctx.arc(px,py,.45+scale*.7,0,2*Math.PI);ctx.fill()
   }
   ctx.fillStyle='#FF7A3D'
   for(let i=0;i<(w<700?3:9);i++){
    const life=(time*.28+i*.381966)%1
    ctx.globalAlpha=.45*Math.sin(life*Math.PI)
    ctx.beginPath()
    ctx.arc(w*((i*.618+.08)%1)+12*Math.sin(time+i),h*(1-life),1.3,0,Math.PI*2)
    ctx.fill()
   }
   ctx.globalAlpha=1
  }
  ctx.strokeStyle=dark?'rgba(76,201,240,.055)':'rgba(11,122,90,.085)'
  for(let row=0;row<(w<700?15:26);row++){
   ctx.beginPath()
   for(let col=0;col<=72;col++){
    const x=col/72,z=row*.15
    const y=.65+row*.019+.09*Math.sin(8*x+time*.36+z)+.04*Math.cos(16*x-z*.5+time*.26)
    ctx.lineTo(w*x,h*y)
   }
   ctx.stroke()
  }
 }
 function draw(now){
  if(!document.hidden&&now-last>=50)frame(now)
  requestAnimationFrame(draw)
 }
 frame(0);requestAnimationFrame(draw)
}
window.addEventListener('DOMContentLoaded',terrain17)
