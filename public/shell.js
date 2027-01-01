const groups8=[['Explore',8,1,17,11],['Analyze',14,0,12,10,15,6],['Recovery',16,9,19,20],['AI Assistant',21],['Reports',5],['Research Mode',18,2,3,4,13,22,7]]
const tour8=[8,14,20,0,18,12,5],slow8=matchMedia('(prefers-reduced-motion: reduce)')
let touring8=false,auto8,recents8=[],lite8=slow8.matches,contrast8=false
try{recents8=JSON.parse(localStorage.getItem('fl-recent')||'[]').filter(i=>records5[i]);lite8||=localStorage.flLite==='1';contrast8=localStorage.flContrast==='1'}catch{}
function remember8(i){
 recents8=[i,...recents8.filter(j=>j!==i)].slice(0,5)
 try{localStorage.setItem('fl-recent',JSON.stringify(recents8))}catch{}
}
function prefs8(){
 document.body.classList.toggle('lite8',lite8)
 document.body.classList.toggle('contrast8',contrast8)
 try{localStorage.flLite=+lite8;localStorage.flContrast=+contrast8}catch{}
}
prefs8()
function shell8(){
 const group=groups8.find(g=>g.includes(page)),n=tour8.indexOf(page)
 el('nav').innerHTML=groups8.slice(0,5).map(g=>'<button title="'+g[0]+'" aria-label="'+g[0]+'" class="'+(group===g?'on':'')+'" onclick="navigate('+g[1]+')">'+icon3(icons3[g[1]])+'<span>'+g[0]+'</span></button>').join('')
 el('jump3').innerHTML=groups8.map(g=>'<optgroup label="'+g[0]+'">'+g.slice(1).map(i=>'<option value="'+i+'" '+(i===page?'selected':'')+'>'+pages[i]+'</option>').join('')+'</optgroup>').join('')
 el('where3').textContent=pages[page]
 el('local8').innerHTML='<select aria-label="Related tools" onchange="navigate(+this.value)">'+group.slice(1).map(i=>'<option value="'+i+'" '+(i===page?'selected':'')+'>'+pages[i]+'</option>').join('')+'</select>'
 el('tour8').hidden=!touring8
 el('tour8').innerHTML='<button onclick="step8(-1)">←</button><b>'+(n<0?'Explore':(n+1)+' / '+tour8.length)+'　'+pages[page]+'</b><button onclick="step8(1)">Next →</button><button onclick="autoTour8()">'+(auto8?'Pause':'Auto · 15s')+'</button><button onclick="present8()">Exit</button>'
 if([14,11,17].includes(page))remember8(+el('pick5').querySelector('[aria-label=Location]').value)
 if(page===14){
  const host=el('app').querySelector('.track3')
  host.insertAdjacentHTML('afterend','<div class="tabs links8"><button onclick="compare8()">Compare sites</button><button onclick="navigate(10)">Play timeline</button><button onclick="navigate(20)">3D terrain</button><button onclick="snapshot8()">Save image</button><button onclick="chartSave8()">Save chart</button></div>')
  const extra=document.createElement('details');extra.className='extra8';extra.innerHTML='<summary>Recovery evidence and scene history</summary>'
  const app=el('app');let next=app.querySelector('.links8').nextElementSibling
  while(next){let after=next.nextElementSibling;extra.append(next);next=after}
  app.append(extra)
 }
 Field.mount(group);if(page===20)terrain8();if(page===0)bands8()
}
function present8(){
 stop9()
 clearInterval(auto8);auto8=null;touring8=!touring8;document.body.classList.toggle('present3',touring8)
 if(touring8){earthTarget=sites.indexOf(s);navigate(8)}else{el('tour8').hidden=true;render();window.dispatchEvent(new Event('resize'))}
}
function step8(d){const n=tour8.indexOf(page);navigate(tour8[(n+d+tour8.length)%tour8.length])}
function autoTour8(){
 if(auto8){clearInterval(auto8);auto8=null}
 else auto8=setInterval(()=>{if(document.hidden||document.querySelector('dialog[open]'))return;if(page===5||el('calc')?.disabled){autoTour8();return}step8(1)},15000)
 el('tour8').querySelectorAll('button')[2].textContent=auto8?'Pause':'Auto · 15s'
}
function dialog8(title,html){
 const d=el('pop8');d.innerHTML='<div class=row><h2>'+title+'</h2><button aria-label="Close" onclick="this.closest(\'dialog\').close()">×</button></div>'+html
 if(!d.open)d.showModal()
}
function search8(){
 dialog8('Find a tool or location','<input id=query8 type=search placeholder="Search country, town, fire, site ID or tool" aria-label="Search FireLens"><div id=matches8></div>')
 const q=el('query8');q.focus()
 q.oninput=()=>{
  const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),v=norm(q.value.trim())
  const row=i=>'<button onclick="el(\'pop8\').close();choose5('+i+');scrollTo(0,0)">'+escape3(records5[i][3])+' · '+records5[i][0]+'<small>'+records5[i][1]+'</small></button>'
  const results=records5.map((r,i)=>norm(r.join(' ')+' '+(sites[i]?.event_id||registry[i-48]?.[0]||Object.keys(india.sites)[i-40])).includes(v)?row(i):'').join('')
  el('matches8').innerHTML=(!v?'<small>Recent locations</small>'+recents8.map(row).join(''):'')+pages.map((p,i)=>norm(p).includes(v)?'<button onclick="el(\'pop8\').close();navigate('+i+')">'+p+'</button>':'').join('')+(v?results:'')||'<p>No matches. Try a country or a tool name.</p>'
 }
 q.onkeydown=e=>{if(e.key==='Enter')el('matches8').querySelector('button')?.click()};q.oninput()
}
function help8(){
 dialog8('Explore FireLens','<div class=tabs><button onclick="el(\'pop8\').close();login5()">Account</button></div><p>1. Choose a marked site on the globe. Numbered circles zoom into groups of sites.</p><p>2. Drag the divider over the satellite image to compare before and after. Select a year to see how greenery changed.</p><p>3. Use Analyze for forecasts or Report to save the evidence. Press Ctrl + K to find any tool.</p><div class=tabs><button onclick="el(\'pop8\').close();navigate(22)">Word guide</button><button onclick="el(\'pop8\').close();present8()">Start review tour</button></div><p><label><input id=lite8 type=checkbox '+(lite8?'checked':'')+'> Reduce motion and graphics load</label></p><p><label><input id=color8 type=checkbox '+(contrast8?'checked':'')+'> Blue and orange map markers</label></p>')
 assist9()
 el('lite8').onchange=e=>{lite8=e.target.checked;prefs8();if(page===8)render()}
 el('color8').onchange=e=>{contrast8=e.target.checked;prefs8();if(page===8)render()}
}
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search8()}
 if(!document.querySelector('dialog[open]')&&touring8&&!document.fullscreenElement&&e.key==='Escape')present8()
})
async function images8(i){return sceneData(sites[i].event_id)}
async function compare8(){
 const i=sites.indexOf(s)
 dialog8('Compare two study sites','<p>Mean greenness across available patches. Seasons and cloud cover can differ.</p><select id=other8 aria-label="Second site">'+sites.map((v,j)=>j===i?'':'<option value="'+j+'">'+escape3(records5[j][3])+' · '+v.country+'</option>').join('')+'</select><div id=two8></div>')
 const other=el('other8')
 other.onchange=async()=>{
  let ids=[i,+other.value],box=el('two8')
  box.innerHTML=ids.map((j,k)=>'<div><h3>'+escape3(records5[j][3])+'</h3><img id=shot8'+k+' alt="Post-fire satellite image"><p>'+sites[j].obs[1][0]+'</p>'+table(['Time','Greenness'],[1,2,7,8,9].map((v,h)=>[times[h],F(mean(sites[j].rows.map(r=>r[v]).filter(x=>x!=null)))]))+'</div>').join('')
  ids.forEach(async(j,k)=>{const im=el('shot8'+k);try{im.src=(await images8(j))['1RGB']}catch{im.alt='Unavailable'}})
 };other.onchange()
}
function png8(canvas,name){
 const a=document.createElement('a');a.download='FireLens-'+name+'.png';a.href=canvas.toDataURL();a.click()
}
function snapshot8(){
 const a=el('left3'),b=el('right3');if(el('loading3')||!a.naturalWidth||!b.naturalWidth)return
 const t=document.createElement('canvas');t.width=1040;t.height=600;let g=t.getContext('2d')
 g.fillStyle='#102636';g.fillRect(0,0,1040,600);g.fillStyle='white';g.font='18px system-ui'
 g.fillText(title(s)+' · '+view3+' · Sentinel-2',12,28)
 ;[a,b].forEach((im,i)=>{g.drawImage(im,8+516*i,42,508,508);g.fillText(s.obs[i?phase3:0][0],10+516*i,580)})
 g.font='12px system-ui';g.fillText('Modified Copernicus Sentinel data',300,579);png8(t,s.event_id)
}
async function preview8(p,im,key='1RGB'){
 try{
  if(p.id<40)im.src=(await images8(p.id))[key]
  else if(p.id<48)im.src=Object.values(india.sites)[p.id-40].images[+key[0]]
  else im.hidden=true
 }catch{im.hidden=true}
}
function card8(p,info){
 clearInterval(playTimer);playTimer=null
 if(!p||p.id>=48)return
 const core=p.id<40,v=core?sites[p.id]:Object.values(india.sites)[p.id-40]
 const panel=document.createElement('div');panel.className='strip8'
 panel.innerHTML='<img alt="Site preview"><select aria-label="Map image layer"><option value=RGB>Natural colour</option>'+(core?'<option value=NDVI>Greenness</option><option value=NBR>Burn signal</option><option value=NDMI>Plant moisture</option>':'')+'</select><output></output><input aria-label="Observation" type=range min=0 max=4 value=1><div><button>Play</button><select aria-label="Speed"><option value=1400>1×</option><option value=700>2×</option></select></div>'
 info.insertBefore(panel,info.lastElementChild)
 const im=panel.querySelector('img'),slider=panel.querySelector('input'),[layer,speed]=panel.querySelectorAll('select'),play=panel.querySelector('button')
 function update(){
  const h=+slider.value;panel.querySelector('output').textContent=times[h]+' · '+(core?v.obs[h][0]:v.dates[h])
  preview8(p,im,h+layer.value)
 }
 function toggle(){clearInterval(playTimer);playTimer=null;if(play.textContent==='Play'){play.textContent='Pause';playTimer=setInterval(()=>{slider.value=(+slider.value+1)%5;update()},+speed.value)}else play.textContent='Play'}
 play.onclick=toggle;speed.onchange=()=>{if(playTimer){toggle();toggle()}}
 layer.onchange=slider.oninput=update;update();if(core)extended8(p,panel,slider,im,layer,play)
}
function terrain8(){
 const canvas=el('relief3'),sel=el('layer3')
 for(const t of ['Satellite image','Greenness','Plant moisture','Year 3 forecast'])sel.add(new Option(t))
 canvas.insertAdjacentHTML('afterend','<div class=terrain8><label>Height<input id=height8 type=range min=0 max=200 value=100></label><label>Sun angle<input id=sun8 type=range max=360 value=120></label><label>Image date<select id=date8>'+opts(times,1)+'</select></label><button id=anim8>Play changes</button><button id=save8>Save terrain</button></div><p id=legend8></p>')
 const id=sites.indexOf(s),palette=['RGB','NDVI','NDMI']
 let seq=0
 async function load(){
  const ver=++seq,m=sel.selectedIndex
  canvas.pix=null
  el('legend8').textContent=['Elevation · low to high','Burn change · green to red','Relative erosion screen · green to red','Natural colour','Observed greenness','Observed moisture','Year 3 model estimate · higher is greener. Grey means missing.'][m]
  el('date8').disabled=m<3||m>5
  if(m>=3&&m<=5){
   try{
    const im=new Image();im.src=(await images8(id))[el('date8').value+palette[m-3]];await im.decode()
    if(!canvas.isConnected||ver!==seq)return
    const off=document.createElement('canvas');off.width=off.height=32
    const g=off.getContext('2d');g.drawImage(im,0,0,32,32);canvas.pix=g.getImageData(0,0,32,32).data
    if(!lite8)canvas.animate([{opacity:.45},{opacity:1}],{duration:450})
   }catch{if(canvas.isConnected)el('legend8').textContent='Image unavailable';return}
  }
  if(m===6)canvas.forecast=new Map(s.rows.map(r=>[r[0],predict(r,2,4)]))
  paint3()
 }
 el('anim8').onclick=()=>{
  if(playTimer){clearInterval(playTimer);playTimer=null;el('anim8').textContent='Play changes';return}
  if(sel.selectedIndex<3||sel.selectedIndex>5)sel.selectedIndex=3
  el('date8').value=0;load();el('anim8').textContent='Pause'
  playTimer=setInterval(()=>{el('date8').value=(+el('date8').value+1)%5;load()},1500)
 }
 sel.onchange=el('date8').onchange=()=>{if(playTimer)el('anim8').click();load()}
 el('height8').oninput=el('sun8').oninput=paint3
 el('save8').onclick=()=>png8(canvas,'terrain-'+s.event_id)
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){el('angle3').value=(+el('angle3').value+e.movementX*2+628)%628;paint3()}}
 load()
}
function chartSave8(){
 if(!chart3||chart3.isDisposed())return alert('Chart unavailable. Reopen the comparison to retry.')
 const a=document.createElement('a');a.download=s.event_id+'-greenness.svg';a.href=chart3.getDataURL({type:'svg',backgroundColor:getComputedStyle(document.body).getPropertyValue('--card').trim()});a.click()
}
function bands8(){
 const r=rows[0];if(!r)return
 el('app').insertAdjacentHTML('beforeend','<details class=extra8><summary>Forecast uncertainty · sample square '+r[0]+'</summary><p>Expanded linear model for this square. Ranges use the 90th percentile of validation errors. They do not guarantee future coverage.</p>'+table(['Year','Forecast','Empirical range','Test coverage'],soilData.interval.map(([q,c],h)=>{const v=enhanced(r,h);return [h+1,F(v),F(v-q)+' to '+F(v+q),F(100*c,1)+'%']}))+'</details>')
}
function extended8(p,panel,slider,im,layer,play){
 const site=sites[p.id],ctx=contextData[site.event_id],hist=rec.sites[site.event_id].history
 const dates=times.map((label,i)=>({label,i,date:site.obs[i][0]}))
 for(const days of [90,180]){
  const target=Date.parse(site.end_anchor)+86400000*days
  const near=ctx.obs.map(([date,val],j)=>({date,val,j,gap:Math.abs(Date.parse(date)-target)})).sort((a,b)=>a.gap-b.gap)[0]
  if(near&&near.gap<=35*86400000)dates.push({...near,label:'≈ '+days/30+' mo'})
 }
 for(const [y,date,val] of hist)if(y>=4&&val!=null)dates.push({label:'Year '+y,date,val})
 dates.sort((a,b)=>a.date.localeCompare(b.date))
 layer.add(new Option('Recovery timeline','series'))
 const standard=slider.oninput
 let sprite,token=0
 async function update(){
  let id=++token
  if(layer.value!=='series'){im.hidden=false;standard();return}
  const item=dates[+slider.value]
  panel.querySelector('output').textContent=item.label+' · '+item.date+(item.val!=null?' · '+F(item.val):'')
  if(item.i!=null){im.hidden=false;preview8(p,im,item.i+'NDVI');return}
  im.hidden=true
  if(item.j==null){panel.querySelector('output').textContent+=' · Mean only';return}
  try{
   if(!sprite){
    const img=new Image();img.src=(await (await read('assets/t'+Math.floor(p.id/4)+'.json')).json())[site.event_id];await img.decode();sprite=img
   }
   if(id!==token)return
   const a=document.createElement('canvas');a.width=a.height=128
   a.getContext('2d').drawImage(sprite,item.j%6*128,Math.floor(item.j/6)*128,128,128,0,0,128,128)
   im.src=a.toDataURL();im.hidden=false
  }catch{panel.querySelector('output').textContent+=' · Frame unavailable'}
 }
 layer.onchange=()=>{slider.max=layer.value==='series'?dates.length-1:4;slider.value=1;update()}
 slider.oninput=update
 const speed=panel.querySelectorAll('select')[1]
 play.onclick=()=>{clearInterval(playTimer);playTimer=null;if(play.textContent==='Play'){play.textContent='Pause';playTimer=setInterval(()=>{slider.value=(+slider.value+1)%(+slider.max+1);update()},+speed.value)}else play.textContent='Play'}
 speed.onchange=()=>{if(playTimer){play.click();play.click()}}
 const more=document.createElement('select');more.setAttribute('aria-label','Explore site data');more.className='more8'
 more.add(new Option('Explore site data…',''))
 for(const [id,label] of [[20,'Terrain & land cover'],[9,'Soil properties'],[19,'Rainfall & climate'],[0,'Recovery forecast'],[16,'Vegetation recovery'],[15,'Spectral layers']])more.add(new Option(label,id))
 more.add(new Option('Quick site summary','summary'),1)
 if(p.id>=35)more.add(new Option('Burn severity',6))
 more.onchange=()=>{
  if(!more.value)return
  if(more.value==='summary'){
   const e=soilData.sites[site.event_id],forecast=mean(site.rows.map(r=>predict(r,2,4)))
   const summary=document.createElement('div');summary.className='summary8'
   summary.innerHTML='<strong>Site summary</strong><p>30 days before the end date</p><p>Rainfall · '+F(e.rain,1)+' mm<br>Root-zone wetness · '+F(e.root30)+'<br>Temperature · '+F(e.temp,1)+' °C</p><p>Elevation · '+e.dem+' m<br>Tree cover · '+ctx.tree+'%</p><p>Year 3 greenness forecast · '+F(forecast)+' (RF6)</p><button>Back to images</button>'
   panel.hidden=true;panel.after(summary);more.value=''
   summary.querySelector('button').onclick=()=>{summary.remove();panel.hidden=false}
   if(playTimer)play.click()
   return
  }
  if(document.fullscreenElement)document.exitFullscreen()
  s=site;grid=selected3=-1;if(+more.value===6)fire=p.id
  navigate(+more.value)
 }
 panel.append(more)
}
