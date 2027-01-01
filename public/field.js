Object.assign(follow9.sites,evidence42.added||{});
const Field=(()=>{
const $=id=>document.getElementById(id),esc=x=>escape3(String(x)),num=x=>Number.isFinite(x)?x.toFixed(3):'—'
const style=document.createElement('style')
style.textContent=`
#planet7 .glass7,.fieldPanel{backdrop-filter:blur(19px) saturate(125%);box-shadow:0 12px 32px #00122426,inset 0 1px #ffffff24}
#planet7 .search7{overflow:visible;gap:6px;z-index:8}
#planet7 .search7 #lookup42{background:#11293ae8;color:white;border:1px solid #90adba85}
#planet7 .search7 #lookup42::placeholder{color:#c4d7dd}
#planet7 .search7 #lookup42:focus{outline:2px solid #78e7c1}
#planet7 .search7 #layers17{margin:0}
#planet7 .fieldPanel>button:first-child{width:35px;padding:4px}
#planet7 .fieldPanel button{margin:3px 0}
#planet7 .fieldPanel select{max-width:100%}
#planet7 .fieldPanel .plot42 text{font-size:20px;letter-spacing:0}
#planet7 .fieldPanel small{letter-spacing:0;text-transform:none;font-size:13px}
#planet7 .glass7 button.quick42{padding:6px}
#planet7 #info7:has(button){scrollbar-width:thin}
@media(min-width:741px){#planet7:has(#info7 button){min-height:752px}}
@media(max-width:740px){
 #planet7 .search7 h1{font-size:17px!important;margin:0}
 #planet7 .search7 #lookup42,#matches42:not(:empty){grid-column:1/-1}
 #planet7 .search7 #matches42:empty{display:none}
 #planet7 .search7 #recent42{grid-column:1/-1;padding:6px}
 #planet7 .buttons7{top:202px!important;z-index:5}
 #planet7:has(#info7 button){min-height:818px!important}
 #planet7 #info7:has(button){max-height:38%!important}
 #planet7 .search7:has(#matches42:not(:empty)){max-height:54%;overflow:auto}
 #planet7 .search7 h1{line-height:24px}
 #planet7 .buttons7 button{padding:9px}
 body.big42 #planet7 .buttons7{top:222px!important}
}
@media(min-width:741px) and (max-width:900px){#planet7 #info7:has(button){max-height:46%}}
#planet7 .search7 h1{font-size:24px;margin:4px 0}
#planet7 .search7 input,#planet7 .search7 select{width:100%;min-height:36px;padding:7px;border-radius:10px}
#planet7 .search7>small{display:none}
#planet7 .search7:has(#matches42:not(:empty)){z-index:32}
#matches42:not(:empty){position:absolute;left:0;right:0;top:100%;background:#102535;padding:6px;border-radius:12px;max-height:200px;overflow:auto;box-shadow:0 8px 30px #0005}
#planet7 #matches42 button{display:block;width:100%;background:#102535;color:white;text-align:left;padding:9px;white-space:normal}
#planet7 #matches42 button:hover{background:#13655c}
.fieldPanel{position:absolute;right:76px;top:14px;background:#0a2235ed;color:white;padding:16px;width:min(315px,45%);z-index:21;border:1px solid #ffffff30;border-radius:18px;max-height:85%;overflow:auto}
.fieldPanel p,.fieldPanel small{color:#d4ebf5!important}.fieldPanel h3{color:white}
.fieldPanel button{margin:2px;padding:8px}
#planet7 .fieldPanel button{color:white;background:#204057}
#planet7 #info7{overflow:auto;max-height:calc(100% - 358px);scrollbar-width:thin}
#planet7 #info7 nav{order:0}#planet7 #info7>button{margin-top:3px}
#planet7 #info7>button.quick42{background:transparent;color:inherit;border:1px solid currentColor}
#planet7 .strip8 img:not([src]),.loading42{background:linear-gradient(105deg,#647f8926 25%,#84d7ce66 48%,#647f8926 70%);background-size:250% 100%;animation:shimmer42 1.5s infinite}
@keyframes shimmer42{to{background-position:-185% 0}}
@keyframes enter42{from{opacity:0;transform:translateY(7px)}}
@keyframes bar42{from{transform:scaleX(0)}}
.fieldPanel,.chart42,.lensGrid,#app .stats{animation:enter42 .35s ease-out}
.fieldPanel meter,.chart42 rect{animation:bar42 .45s ease-out;transform-origin:left}
body:not(.lite8) button{transition:background-color .2s,box-shadow .2s,transform .2s}
body:not(.lite8) button:active{transform:scale(.97)}
#desk42{width:min(930px,96vw);max-height:94dvh;overflow:auto;border:1px solid #65949566;border-radius:22px;background:#f7fcfb;color:#103334;padding:clamp(14px,3vw,30px);box-shadow:0 26px 100px #0006}
.night #desk42{background:#0b2030;color:#f2fafb}
#desk42::backdrop{background:#000912aa;backdrop-filter:blur(6px)}
#desk42 button,#desk42 select,.tools42 button{margin:2px;padding:9px 12px;border-radius:11px}
#desk42 :is(p,li,dd){line-height:1.55;color:inherit}
#desk42 h2{margin:0;font-size:23px}
#desk42 dt,.advice42 dt{font-weight:700;margin-top:13px}
#desk42 dd,.advice42 dd{margin:4px 0 12px}
#desk42 .row{gap:6px}
#desk42 canvas{max-width:100%;display:block;margin:auto;max-height:56vh;object-fit:contain;border-radius:12px}
#desk42:fullscreen{width:100vw;max-height:none;border-radius:0}
#desk42 input[type=range]{width:100%}
#desk42 a,.advice42 a{color:inherit;text-decoration:underline}
#desk42 .heat42{display:grid;grid-template-columns:repeat(16,1fr);width:min(100%,51vh);aspect-ratio:1;gap:1px}
#desk42 .heat42 button{padding:0;border-radius:2px;margin:0;border:0;font-size:11px;color:#10243b}
#desk42 .heat42 button:is(:hover,:focus){outline:3px solid #53c6f5;z-index:1}
#desk42 .pair42{display:flex;gap:20px;flex-wrap:wrap}
.pair42>div{flex:1 1 260px}
#desk42 .reply42,.advice42{border:1px solid #66939c66;border-radius:16px;margin:12px 0;padding:16px}
#desk42 :focus-visible,#planet7 :focus-visible,#nav :focus-visible{outline:3px solid #3bb6ec;outline-offset:2px}
#desk42 .plot42{width:100%;height:auto}
.tools42{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#fieldPrefs{padding:7px 10px;min-width:0;font-size:14px}
#fieldPrefs summary{cursor:pointer}
#fieldPrefs button{display:block;padding:6px}
body.big42 :is(p,li,button,select,input,dd,dt,summary,td,small){font-size:17px!important;line-height:1.45}
body.lite8 *,body.lite8 *::after,body.lite8 *::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media(max-width:900px){
body #nav{grid-template-columns:repeat(5,minmax(0,1fr))!important}
body #nav button{white-space:normal;min-width:0;font-size:11px;line-height:1.2;flex-direction:column}
#planet7 .fieldPanel{inset:auto 6px 8px;width:auto;max-height:65%;z-index:40;background:#0c2436}
#planet7 .search7{max-height:44%;overflow:auto}
#matches42:not(:empty){position:static}
#planet7 #info7{max-height:47%}
#planet7:has(#info7 button){min-height:730px}
}
@media print{.tools42,#fieldPrefs{display:none!important}}
`
document.head.append(style)
const features=['Time machine','Damage map','Restoration','Copilot','Five-page report']
let cleanup=()=>{},panel
function desk(title,html){
 const old=$('desk42');if(old){cleanup();old.close();old.remove()}
 cleanup=()=>{}
 const d=document.createElement('dialog');d.id='desk42';d.setAttribute('aria-label',title)
 const host=document.fullscreenElement||document.body
 host.append(d)
 d.innerHTML=`<div class=row><h2 style="flex:1">${esc(title)}</h2><button id=exit42>Close ×</button></div>${html}`
 $('exit42').onclick=()=>d.close()
 d.onclose=()=>{if(d===$('desk42'))cleanup();d.remove()}
 d.showModal()
 return d
}
function keyOf(i){return i<40?sites[i].event_id:i<48?Object.keys(india.sites)[i-40]:registry[i-48][0]}
function loc(i){return records5[i][3]+' · '+records5[i][0]}
function here(){return page===11?40+indiaIndex:page===17?48+entry3:page===8&&selected9!=null?selected9:sites.indexOf(s)}
function tabs(i){
 return features.map((x,j)=>(i>=48&&j<2||i>=40&&j===1||i>=48&&j===4)?'':`<button onclick="Field.open(${i},${j})">${x}</button>`).join('')
}
function mount(group){
 const current=here()
 const buttons=$('nav').querySelectorAll('button')
 buttons[1].onclick=()=>{const current=here();if(current>=40)choose5(current);else{if(s!==sites[current])grid=selected3=-1;s=sites[current];navigate(14)}}
 buttons[2].onclick=()=>{const current=here();if(current>=40)open(current,2);else{if(s!==sites[current])grid=selected3=-1;s=sites[current];navigate(16)}}
 buttons[4].onclick=()=>{const current=here();if(current>=40&&current<48)indiaReport(current);else if(current>=48)desk('Site evidence',report(current)+'<button onclick="this.closest(\'dialog\').close();navigate(5)">Open core site reports</button>');else{if(s!==sites[current])grid=selected3=-1;s=sites[current];navigate(5)}}
 if(page!==8)buttons[0].onclick=()=>{earthTarget=current;navigate(8)}

 if(!$('fieldPrefs')){
  $('local8').insertAdjacentHTML('afterend','<button id=fieldPrefs title="Research mode and accessibility" aria-label="Research mode and accessibility">Research & display</button>')
  $('fieldPrefs').onclick=settings
 }
 if([0,14,16,5,11,17,10,21].includes(page)){
  const tools=document.createElement('div');tools.className='tools42';tools.innerHTML=tabs(here())
  $('app').prepend(tools)
 }
 const ai=buttons[3];ai.onclick=()=>open(here(),3)
 if(group[0]==='Research Mode')research()
 if(page===5)$('app').querySelector('.tools42').insertAdjacentHTML('beforeend','<button onclick="Lens.open(3)">Saved sites</button>')
}
function settings(){
 desk('Tools',`<h3>Research Mode</h3><div class=row>${groups8.at(-1).slice(1).map(n=>`<button onclick="document.getElementById('desk42').close();navigate(${n})">${pages[n]}</button>`).join('')}</div>
 <h3>Display</h3>${['Larger text','Reduce motion','Colour-blind palette and numbered cells','Day and night by UTC'].map((x,n)=>`<p><label><input type=checkbox id=pref${n}> ${x}</label></p>`).join('')}<p>Daylight is an approximation based on time and season. Cloud movement is illustrative.</p><button onclick="document.getElementById('desk42').close();present8()">Presentation mode</button>`)
 ;[document.body.classList.contains('big42'),lite8,contrast8,Field.solar].forEach((v,n)=>{
  const x=$('pref'+n);x.checked=v;x.onchange=()=>{
   document.body.classList.toggle('big42',$('pref0').checked)
   lite8=$('pref1').checked||slow8.matches;contrast8=$('pref2').checked;Field.solar=$('pref3').checked
   prefs8();try{localStorage.flSize=+$('pref0').checked;localStorage.flSun=+Field.solar}catch{}
   if($('planet7'))$('planet7').dataset.refresh=1
  }
 })
}
function research(){
 const e=evidence42
 $('app').insertAdjacentHTML('afterbegin',`<article><small>RESEARCH MODE</small><h2>What the data covers</h2><p>${e.core} training and evaluation sites · ${e.patches.toLocaleString()} Sentinel-2 patches · 8 separate Indian sites · ${e.fine} distinct site dates including extra greenness frames and longer-term observations. Year 4 and year 5 observations are available for all 40 core sites.</p>
 <p>${e.inventory} inventory records. ${e.paired} have three-date MODIS grids (${e.cells.toLocaleString()} cells). ${e.coarse} usable MODIS site dates. ${e.y5} locations have an observation 5–6 years later. Including ${e.indian} Indian inventory locations with MODIS observations. All collections together span ${e.countries} countries. Different resolutions and possible overlapping fires preclude pooling these counts as independent samples.</p>
 <button id=cohort42>Core patch CSV</button> <button id=extra42>Additional MODIS summary CSV</button><details><summary>Five algorithms · same six inputs and site splits</summary><p>Separate reproducibility run with scikit-learn ${e.version}. Test errors on seven held-out sites. These fits do not replace the deployed forest.</p>${table(['Year','Model','Patches','Mean absolute error','Root mean squared error'],e.bench.filter(r=>r[1]==='test').map(([h,,m,n,a,b])=>[h,m,n,a,b]))}<a download href="data/benchmark.csv">Validation and test results CSV</a></details></article>`)
 $('cohort42').onclick=()=>download(['site,split,cell,pre_green,post_green,pre_burn,post_burn,pre_moisture,post_moisture,y1,y2,y3',...sites.flatMap(s=>s.rows.map(r=>[s.event_id,s.split,...r].join(',')))].join('\n'),'core-patches.csv','text/csv')
 $('extra42').onclick=()=>download(['id,dates,start,end,before,early,year3,year5',...Object.entries(e.added).map(([id,[n,a,b,v]])=>[id,n,a,b,v[-1],v[0],v[3],v[5]].join(','))].join('\n'),'additional-modis.csv','text/csv')
}
function search(root,points,select,publish,fly){
 const host=root.querySelector('.search7')
 $('country7').insertAdjacentHTML('beforebegin','<input id=lookup42 type=search placeholder="Search places or fires" aria-label="Search country, region, town or fire" autocomplete=off><div id=matches42></div>')
 const q=$('lookup42'),list=$('matches42'),norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const index=points.map(p=>norm([p.name,p.nation,keyOf(p.id),...(places4[keyOf(p.id)]||[]).slice(0,2),p.id>=48?registry[p.id-48][1]:''].join(' ')))
 q.oninput=()=>{
  const v=norm(q.value.trim());list.replaceChildren();if(!v)return
  for(const p of points.filter(p=>v.split(/\s+/).every(term=>index[p.id].includes(term))).slice(0,10)){
   const b=document.createElement('button');b.textContent=loc(p.id);b.onclick=()=>{q.value='';list.replaceChildren();select(p);host.scrollTop=0};list.append(b)
  }
  if(!list.children.length)list.textContent='No study site found'
 }
 q.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click();if(e.key==='Escape'){q.value='';q.oninput()}}
 const b=document.createElement('button');b.textContent='Recent Fires';b.id='recent42';host.append(b)
 b.onclick=()=>recent(root,publish,fly)
}
function floating(root,title){
 root.querySelector('.fieldPanel')?.remove()
 const x=document.createElement('aside');x.className='fieldPanel';x.innerHTML=`<button style="float:right" aria-label="Close panel">×</button><h3>${esc(title)}</h3>`
 x.firstChild.onclick=()=>x.remove();root.append(x);return x
}
function recentWildfires(events,hours,now=Date.now()){
 const points=new Map()
 for(const event of events){
  if(!event?.id||event.closed||!event.categories?.some(c=>c.id==='wildfires'))continue
  for(const g of event.geometry||[]){
   if(g.type!=='Point'||!Array.isArray(g.coordinates))continue
   const [x,y]=g.coordinates,time=Date.parse(g.date)
   if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>180||Math.abs(y)>90)continue
   if(!(time<=now&&time>=now-hours*3600000)||points.get(event.id)?.time>=time)continue
   const name=(event.title||'Wildfire')+' · '+new Date(time).toISOString().slice(0,16).replace('T',' ')+' UTC'
   points.set(event.id,{x,y,time,name,firms:true})
  }
 }
 return [...points.values()].sort((a,b)=>b.time-a.time)
}
const feedCache=new Map()
let feedChoice='events',feedHours='24'
function recent(root,publish,fly){
 const x=floating(root,'Recent Fires')
 x.insertAdjacentHTML('beforeend',`<label>Show<select id=feed42><option value=events>Recent Wildfires</option><option value=firms>Recent Fires</option></select></label><select id=period42 aria-label="Observation period"><option value=24>Last 24 hours</option><option value=48>Last 48 hours</option><option value=168>Last 7 days</option></select><button id=reload42>Refresh</button><button id=off42>Hide layer</button><p id=source42></p><div role=status id=note42></div><div id=list42></div>`)
 const feed=$('feed42'),period=$('period42'),note=$('note42'),list=$('list42'),refresh=$('reload42'),trigger=$('recent42')
 feed.value=feedChoice;period.value=feedHours
 let request=0
 $('off42').onclick=()=>{request++;trigger.textContent='Recent Fires';publish([]);x.remove()}
 function show(){
  if(!x.isConnected)return
  const data=feedCache.get(feed.value),hours=Number(period.value),now=Date.now()
  list.replaceChildren()
  if(!data){publish([]);trigger.textContent='Recent Fires';note.textContent='';return}
  const pts=feed.value==='events'?recentWildfires(data.events,hours,now):data.points
   .filter(([y,x,t])=>Number.isFinite(y)&&Number.isFinite(x)&&t<=now&&t>=now-hours*3600000)
   .map(([y,x,time,confidence])=>({y,x,time,firms:true,name:y.toFixed(2)+', '+x.toFixed(2)+' · '+confidence+' confidence · '+new Date(time).toISOString().slice(0,16).replace('T',' ')+' UTC'}))
  publish(pts)
  trigger.textContent='▲ '+feed.selectedOptions[0].textContent+' · '+hours+'h'
  note.textContent=(pts.length?pts.length+' markers'+(pts.length>50?' · newest 50 listed':''):'No matches in this period')+' · Updated '+new Date(data.asOf).toLocaleString()
  for(const p of pts.slice(0,50)){
   const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>fly(p.y,p.x,7);list.append(b)
  }
 }
 async function load(force=false){
  const id=++request,key=feed.value,wild=key==='events'
  feedChoice=key
  $('source42').textContent=wild?'▲ NASA EONET · Open wildfires by latest reported location. Coverage may be incomplete.':'▲ NASA FIRMS · Satellite heat detections, including possible non-wildfire sources. One point per 1° cell per time band.'
  show()
  refresh.disabled=false
  if(!force&&feedCache.has(key)&&Date.now()-feedCache.get(key).asOf<300000)return
  refresh.disabled=true;note.textContent='Reading NASA '+(wild?'EONET':'FIRMS')+'…'
  try{
   if(location.protocol==='file:')throw Error()
   const result=await read('/api/'+key),data=await result.json()
   if(!x.isConnected||id!==request)return
   if(wild?!Array.isArray(data.events):!Array.isArray(data.points)||!Number.isFinite(data.asOf))throw Error()
   feedCache.set(key,wild?{events:data.events,asOf:Date.now()}:data)
   show()
  }catch{
   if(x.isConnected&&id===request){show();note.textContent+=(note.textContent?' · ':'')+'Refresh unavailable. Use the signed-in online app or retry later.'}
  }finally{if(id===request)refresh.disabled=false}
 }
 feed.onchange=()=>load()
 period.onchange=()=>{feedHours=period.value;if(feedCache.has(feed.value))show()}
 refresh.onclick=()=>load(true)
 load()
}
function card(root,info,p){
 info.scrollTop=0;const b=document.createElement('button');b.className='quick42';b.textContent='Quick analysis'
 info.append(b)
 b.onclick=()=>{
  const x=floating(root,p.name)
  x.insertAdjacentHTML('beforeend',summary(p.id)+tabs(p.id))
 }
}
function summary(i){
 if(i>=40)return '<p>'+esc(facts(i).event)+'</p><p>'+esc(facts(i).gain)+'</p>'
 const d=Lens.study(sites[i]),y=d.years[2]
 return `<p>Year 3 · ${d.group.length} matched squares</p>${classify(y.score)}${plot([d.pre,d.post,...d.years.map(y=>y.v)])}<small>Observed greenness · before to year 3</small><p>${rec.sites[sites[i].event_id].history.filter(r=>r[0]>=4).map(r=>'Year '+r[0]+' · '+num(r[2])).join(' / ')}</p><small>Later readings use the wider site, not the matched loss group.</small>`
}
const phases=['Before fire','After fire','Year 1','Year 2','Year 3']
async function frames(i,extra=false){
 const site=sites[i],ind=Object.values(india.sites)[i-40]
 const decode=async src=>{if(!src)throw Error('Missing scene');const a=new Image();a.src=src;await a.decode();return a}
 if(extra){
  const rows=contextData[site.event_id].obs
  const sheet=await decode((await (await read('assets/t'+Math.floor(i/4)+'.json')).json())[site.event_id])
  return rows.map(([date,v,valid],j)=>({label:date+' · NDVI '+num(v)+' · '+valid+'% valid',draw:(g,x,w)=>g.drawImage(sheet,j%6*128,Math.floor(j/6)*128,128,128,x,0,w,w)}))
 }
 const data=site?await images8(i):ind.images
 return Promise.all(phases.map(async(n,j)=>{
  const a=await decode(data[site?j+'RGB':j])
  return {src:a.src,label:n+' · '+(site?site.obs[j][0]:ind.dates[j]),draw:(g,x,w)=>g.drawImage(a,x,0,w,w)}
 }))
}
function download(data,name,type='text/plain'){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
async function timeline(i){
 const d=desk('Satellite time machine',`<p>${esc(loc(i))}</p><div class=row><select id=series42 aria-label="Image series"><option>Key dates · natural colour</option>${i<40?'<option>Extra dates · greenness</option>':''}</select><button id=wide42>Full screen</button></div>
 <canvas class=loading42 id=movie42 width=1000 height=580 aria-label="Before image on left and selected date on right"></canvas><p id=status42 role=status>Loading images…</p>
 <fieldset disabled style="border:0;padding:0"><input aria-label="Image date" id=seek42 type=range min=0 step=1><div class=row><button id=go42>Play</button><select aria-label="Speed" id=speed42><option value=2000>0.5×</option><option value=1000 selected>1×</option><option value=500>2×</option></select><button id=export42>Export animation</button><button id=png42>Save PNG</button></div></fieldset><p>Only acquired dates are shown. Extra dates use the first available frame as reference. Gaps are not filled. Dark masked pixels have no usable value.</p>`)
 const cv=$('movie42'),g=cv.getContext('2d'),bar=$('seek42'),series=$('series42'),go=$('go42'),speed=$('speed42'),exp=$('export42'),status=$('status42'),fs=d.querySelector('fieldset')
 let seq=[],timer,rec,version=0
 function stop(){clearInterval(timer);go.textContent='Play';timer=null}
 cleanup=()=>{stop();if(rec?.state==='recording')rec.stop();if(document.fullscreenElement===cv)document.exitFullscreen()}
 function draw(){
  const j=+bar.value;g.fillStyle='#071927';g.fillRect(0,0,1000,580)
  ;[0,j].forEach((n,k)=>{seq[n].draw(g,500*k,499);g.fillStyle='#a4f6db';g.font='bold 19px sans-serif';g.fillText(seq[n].label,12+500*k,531,476)})
  g.fillStyle='white';g.font='17px sans-serif';g.fillText('FireLens AI    /    '+loc(i),12,563,965)
  status.textContent=seq[j].label+' · '+(j+1)+' of '+seq.length
 }
 series.onchange=async()=>{
  const token=++version;stop();fs.disabled=true;cv.classList.add('loading42');g.clearRect(0,0,1000,580);status.textContent='Loading scenes…'
  try{const r=await frames(i,series.selectedIndex===1);if(!r.length)throw Error()
   if(token!==version)return
   seq=r;bar.max=seq.length-1;bar.value=Math.min(1,seq.length-1);fs.disabled=false;draw()
  }catch{if(token===version)status.textContent='These scenes could not load. Switch series or reopen the timeline.'}
  finally{if(token===version)cv.classList.remove('loading42')}
 }
 function play(){go.textContent='Pause';timer=setInterval(()=>{bar.value=(+bar.value+1)%seq.length;draw()},+speed.value)}
 go.onclick=()=>timer?stop():play();bar.oninput=draw;speed.onchange=()=>{if(timer){stop();play()}}
 $('wide42').onclick=async()=>{try{if(document.fullscreenElement===cv)await document.exitFullscreen();else await cv.requestFullscreen()}catch{status.textContent='Full screen unavailable on this browser.'}}
 $('png42').onclick=()=>cv.toBlob(b=>download(b,keyOf(i)+'-'+bar.value+'.png'))
 exp.onclick=async()=>{
  stop()
  try{
   const mime=['video/webm;codecs=vp8','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m))
   if(!mime||!cv.captureStream)throw Error()
   const chunks=[],stream=cv.captureStream(15)
   rec=new MediaRecorder(stream,{mimeType:mime})
   rec.ondataavailable=e=>chunks.push(e.data)
   rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(!d.open)return
    const b=new Blob(chunks,{type:mime})
    if(b.size)download(b,keyOf(i)+'-recovery.'+(mime.includes('mp4')?'mp4':'webm'))
    fs.disabled=series.disabled=false;status.textContent=b.size?'Animation exported':'Recording unavailable. Save a PNG instead.'
   }
   rec.start();fs.disabled=series.disabled=true
   for(let j=0;j<seq.length&&d.open;j++){bar.value=j;draw();status.textContent='Recording · '+status.textContent;await new Promise(r=>setTimeout(r,+speed.value))}
   if(rec.state==='recording')rec.stop()
  }catch{fs.disabled=series.disabled=false;status.textContent='Video export unavailable. Try Chrome or use Save PNG.'}
 }
 series.onchange()
}
const labels=['Little or no signal','Mild','Moderate','Severe','Very severe','Insufficient data']
const colors=()=>contrast8?['#b9ecfc','#fee08b','#e49535','#3976ad','#593889','#bcc3c9']:['#38b77f','#f6db5b','#f79337','#e54b44','#853cba','#a6afb9']
function bins(site){
 const grid=Array(256).fill(5),values=[],counts=[0,0,0,0,0,0]
 for(const r of site.rows){
  if(!Number.isFinite(r[3])||!Number.isFinite(r[4]))continue
  const v=+(r[3]-r[4]).toFixed(5)
  values[r[0]]=v;grid[r[0]]=[.1,.27,.44,.66].filter(n=>v>=n).length
 }
 grid.forEach(x=>counts[x]++)
 const n=counts.slice(1,5).reduce((a,b)=>a+b)
 return {grid,values,counts,n,area:n?(n*10.24).toFixed(2)+' ha · '+(n*.1024).toFixed(3)+' km²':'0 ha · 0 km²'}
}
function heat(i){
 const t=sites[i],b=bins(t),palette=colors()
 desk('Damage map',`<p>${esc(loc(i))} · ${t.obs[0][0]} → ${t.obs[1][0]}</p><div class=pair42><div><div class=heat42>${b.grid.map((v,j)=>`<button title="Square ${j} · ${labels[v]}" aria-label="Square ${j} · ${labels[v]}" style="background:${palette[v]};color:${v===3||v===4?'white':'#123'}">${contrast8?v===5?'–':v:''}</button>`).join('')}</div><p id=cell42 aria-live=polite>Select a square for its burn signal.</p></div><div><h3>${b.area}</h3>${b.n} grid squares with elevated burn signal. This is their combined footprint, not measured burned area.
 ${labels.map((l,j)=>`<p><span style="background:${palette[j]};display:inline-block;width:18px;height:14px"></span> ${j===5?'–':j} · ${l} (${b.counts[j]})</p>`).join('')}</div></div>
 <small>Each square covers 320 × 320 m. The pre-fire minus post-fire Normalized Burn Ratio uses exploratory breaks at 0.10, 0.27, 0.44 and 0.66. Local thresholds need validation. Grey cells are excluded.</small>`)
 document.querySelectorAll('.heat42 button').forEach((button,j)=>button.onmouseenter=button.onclick=button.onfocus=()=>{$('cell42').textContent='Square '+j+' · '+labels[b.grid[j]]+' · burn signal '+num(b.values[j])})
}
function plot(values,forecast=[]){
 const floor=Math.min(0,...values,...forecast),ceil=Math.max(1,...values,...forecast)
 const xy=(v,j)=>[55+122*j,183-144*(v-floor)/(ceil-floor)]
 const series=(vs,c,dash)=>`<polyline points="${vs.map(xy).map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="${dash}"/>${vs.map((v,j)=>`<circle cx="${xy(v,j)[0]}" cy="${xy(v,j)[1]}" r="5" fill="${c}"/>`).join('')}`
 return `<svg class="chart42 plot42" viewBox="0 0 610 230" width="100%" role=img aria-label="Greenness ${values.map(num).join(', ')}"><g fill="currentColor" font-size="16" text-anchor="middle">${values.map((v,j)=>`<text x="${55+122*j}" y="19">${num(v)}</text><text x="${55+122*j}" y="220">${['Before','After','Year 1','Year 2','Year 3'][j]}</text>`).join('')}</g>${series(values,'#18ae93',0)}${series(forecast,'#e19337','8 5')}</svg>`
}
const bands=[
 ['Very limited recovery','Conduct a detailed ecological assessment'],
 ['Poor recovery','Prioritize field inspection'],
 ['Partial recovery','Assess restoration requirements'],
 ['Moderate recovery','Inspect slower-growing patches'],
 ['Strong greenness recovery','Continue monitoring']]
function classification(n){return n==null?['Insufficient evidence','Collect comparable images']:bands[Math.min(4,Math.floor(n/20))]}
function classify(n){const [label,action]=classification(n);return `<p><b>${n==null?'':n+'/100 · '}${label}</b><br>${action}</p><small>Proposed bands in 20-point steps. Ecological validation pending.</small>`}
const prompts=['Event evidence','Vegetation affected','Greenness regained','Potentially exposed ground','Erosion screening','Possible constraints','Field priorities','Next observation']
function facts(i,h=2){
 const id=keyOf(i),v=sites[i],ind=Object.values(india.sites)[i-40],r=registry[i-48],m=follow9.sites[id]?.[3]
 const event=v?`${v.event_source.replaceAll('_',' ')} · ${v.start_anchor} to ${v.end_anchor}. ${v.detections} detections.${v.split==='train'?' Training site.':''}`:ind?`${ind.hotspots} heat detections · ${ind.start} to ${ind.end}.`:`Inventory anchor ${r[4]} · ${id}.`
 const date=v?rec.sites[id].history.filter(z=>z[0]>=4).at(-1)?.[1]||v.obs[h+2][0]:ind?ind.dates[4]:follow9.sites[id]?.[2]||r[4]
 const next='Check for newer observations since '+date+'. Compare a cloud-free scene in the same season each year and inspect after heavy rain when safe.'
 if(!v){
  const valid=m&&[-1,0,3].every(j=>Number.isFinite(m[j]))
  const gain=valid?`MODIS greenness before ${num(m[-1])}, early ${num(m[0])}, year 3 ${num(m[3])}. These coarse means can cover different valid pixels.`:ind?'Five dated images are available. Prediction errors alone do not measure greenness regained.':'No matched recovery series available.'
  return {event,loss:valid?'Change in mean greenness '+num(m[0]-m[-1])+'. Area unknown.':'No comparable local area estimate.',gain,ground:'No paired exposed-soil layer.',risk:'Unrated. Verify cover and slope.',limits:'Check land use and seasonal differences before inferring damage.',inspect:'Verify the perimeter and look for runoff channels before selecting plots.',next}
 }
 const d=Lens.study(v),y=d.years[h],low=d.group.filter(r=>(r[h+7]-r[2])/(r[1]-r[2])<.8),ids=[...new Set([...d.steep.map(f=>f.i),...low.map(r=>r[0]),...d.flags.map(f=>f.i)])].slice(0,5)
 return {event,loss:`${d.eligible.length} of ${v.rows.length} usable squares lost at least 0.10 greenness units. Their footprint is ${(10.24*d.eligible.length).toFixed(2)} ha.`,
 gain:y.score==null?'No matched loss cohort.':`Year ${h+1} · ${Math.round(y.gain*100)}% of the mean drop returned across ${d.group.length} matched squares. Values above 100% indicate greener conditions than before.`,
 ground:`${d.flags.length} post-fire exposure flags${d.flags.length?' including '+d.flags.slice(0,4).map(f=>f.i).join(', '):''}. Current exposure needs checking.`,
 risk:`${d.steep.length} flags also have estimated grade ≥20%. This screens for runoff potential without measuring soil loss.`,
 limits:`${low.length} matched squares regained less than 80%. Check rainfall, seasonal timing and land use. Satellite data alone cannot identify the cause.`,
 inspect:classification(y.score)[1]+(ids.length?'. Check squares '+ids.join(', ')+' for bare ground and returning native plants.':'. Verify native cover on representative plots.'),next}
}
const flora={
 Spain:['Cork oak','Quercus suber','Check acidic, freely draining sandy soils and Mediterranean winter rain. Assess moisture after autumn rains.','https://www.euforgen.org/species/quercus-suber/'],
 Canary:['Canary Island pine','Pinus canariensis','Check native pine belt, volcanic substrate and local fog. Rainfall varies widely with elevation. Assess at wet-season onset.','https://www.nature.com/articles/hdy201422'],
 Canada:['Trembling aspen','Populus tremuloides','Check moist aerated loams and summer moisture. Inspect natural root shoots after thaw before considering planting.','https://research.fs.usda.gov/silvics/quaking-aspen'],
 USA:['Blue oak','Quercus douglasii','California foothill woodland only. Check well-drained soils, winter rainfall and summer drought. Assess after autumn rain.','https://www.srs.fs.usda.gov/pubs/misc/ag_654/volume_2/quercus/douglasii.htm'],
 Australia:['Yellow box','Eucalyptus melliodora','Check fertile sandy or alluvial woodland soils and local seasonal rainfall. Assess after sustained rain outside heat or frost.','https://plantnet.rbgsyd.nsw.gov.au/cgi-bin/NSWfl.pl?lvl=sp&name=Eucalyptus~melliodora&page=nswfl'],
 India:['Palash','Butea monosperma','Dry deciduous settings only. Tolerates varied soils. Reported rainfall range 450–4,500 mm/year. Check drainage at monsoon onset.','https://apps.worldagroforestry.org/treedb/AFTPDFS/Butea_monosperma.PDF']
}
function native(i){
 const region=places4[keyOf(i)]?.[1],country=records5[i][0]
 const f=flora[/Tenerife|Las Palmas/.test(region)?'Canary':country==='Portugal'?'Spain':country==='USA'&&region!=='California'?'':country==='Australia'&&i>=48?'':country]
 return `<h3>Native vegetation check</h3>${f?`<b>Regional example · ${f[0]} (<i>${f[1]}</i>)</b><p>${f[2]} <a href="${f[3]}" target="_blank" rel="noopener">Species reference ↗</a></p>`:'No verified species profile for this region.'}
 <p>Confirm local range, pre-fire vegetation and rainfall with an ecologist. Inspect root-zone moisture and water needs during establishment. No irrigation rate or planting prescription can be inferred here. Protect natural regeneration first.</p>`
}
function report(i,h=2){
 return `<section class=advice42><h3>Restoration assessment</h3><small>${esc(loc(i))} · ${i<40?'Model-assisted rules':'Evidence summary'} · ${esc(keyOf(i))}</small><dl>${Object.values(facts(i,h)).map((v,j)=>`<dt>${prompts[j]}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${native(i)}</section>`
}
const papers=[
 ['Forest structure after fire · Landsat and GEDI (2023)','https://www.mdpi.com/2072-4292/15/12/3107'],
 ['Post-fire erosion assessment using GIS (2022)','https://www.mdpi.com/2071-1050/14/12/7339']]
function copilot(i){
 const topics=['Why is recovery slow?','Highest damage','Compare with India','Explain the graph','Why this forecast?','Where to restore?','Show evidence','Research papers','What does FireLens do?']
 const d=desk('FireLens AI Copilot',`<p>${esc(loc(i))} · Local evidence retrieval · no cloud model</p>
 <div class=row><label for=india42>Compare with</label>
 <select id=india42 aria-label="Indian comparison site">${records5.slice(40,48).map((r,j)=>`<option value="${40+j}">${esc(r[3])}</option>`).join('')}</select></div>
 <div id=history42 role=log aria-label="Copilot chat"></div><div id=questions42></div>
 <form class=row id=ask42><input required maxlength=360 style="min-width:0;flex:1" id=query42 aria-label="Question" placeholder="Ask about this location"><button id=send42>Send ↑</button></form>
 <button id=new42>New chat</button><button id=voice42>Dictate</button><button id=speak42>Read aloud</button><button id=save42>Export chat</button>${i<40?'<button id=local42>Original assistant</button>':''}<small id=msg42 role=status> Speech support depends on the browser. Dictation may send audio to its speech service.</small>`)
 let history=[],last=-1,recognizer
 const q=$('query42'),log=$('history42'),msg=$('msg42')
 const overview='FireLens AI helps you see what changed after a wildfire and how much vegetation grew back. It compares satellite images from before and after the fire. At study sites, you can explore damage maps, compare observed greenness with forecasts for the next three years, and find areas worth checking for restoration.'
 function answer(t,question){
  const words=question.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  const ask=words.replace(/^(?:hi+|hey+|hello+|good morning|good afternoon|good evening)\b *(?:there\b|firelens(?: ai)?\b)? */,'').trim()
  if(words&&!ask)return show(-2,question,'Hey! I’m FireLens. Want a quick tour of the project, or should we explore '+loc(i)+' together?')
  if(t===8||/^(?:what (?:is|s|does|can) |what |explain |describe |tell me about |about |how (?:does|do) |what are )?(?:(?:the|this|your|our) )?(?:project|app|website|tool|fire ?lens(?: ai)?|you|copilot)(?: (?:do|does|work|works|can do|do here|all about|used for|about|features))?$/.test(ask)||/^(?:who are you|what do you do|what can you do|what is this|what is this for|what does this do|project overview|what is the purpose of this project|tell me more about this project)$/.test(ask))
   return show(8,question,overview)
  if(/^(?:how (?:do|can|should) i (?:use|start)|help|quick tour|get started|show me around)/.test(ask)||last===8&&/^(?:more|tell me more|how|how so)$/.test(ask))
   return show(-2,question,'Choose a country and location on the globe. Green markers open recovery studies. Orange markers show fire inventory records. Open a study and choose Damage map to inspect individual squares or Time machine to compare dates.')
  if(/^(thanks|thank you|thanks a lot|thank you so much)$/.test(ask))return show(-2,question,'You’re welcome! What would you like to explore next?')

  const f=facts(i),v=sites[i],study=v?Lens.study(v):null,ind=Object.values(india.sites)[+$('india42').value-40],err=ind.metrics[2][5]
  const requested=Number(question.match(/year\s*([123])/i)?.[1]||3)-1
  const source=keyOf(i),top=study?.years[requested].why.ranked[0],rank=v?v.rows.slice().sort((a,b)=>(b[3]-b[4])-(a[3]-a[4]))[0]:null
  let en
  if(t===0){en=f.limits+' '+f.gain}
  if(t===1&&rank){en='Square '+rank[0]+' has the largest burn-ratio drop ('+num(rank[3]-rank[4])+'). This is a signal to inspect.'}
  if(t===2){
   const mae=v?mean(v.rows.filter(r=>Number.isFinite(r[9])).map(r=>Math.abs(predict(r,2,4)-r[9]))):i<48?Object.values(india.sites)[i-40].metrics[2][5]:null
   const pair=num(mae)+' / '+num(err)+' · '+places4[ind.id][0]
   en='Year 3 forest mean absolute error, selected site / Indian site: '+pair+'. Lower means closer predictions. Training scores are not independent. A dash means no comparable result.'
  }
  if(t===3){en='In a recovery comparison, the solid line shows observed greenness and the dashed line is the estimate. '+f.gain}
  if(t===4&&top){en='Year '+(requested+1)+' forecast '+num(study.years[requested].why.total)+'. '+top.label+' moved the year '+(requested+1)+' forest estimate by '+num(top.v)+' relative to its baseline. This explains model behaviour, not cause.'}
  if(t===5){en=f.inspect+' '+f.risk}
  if(t===6){en=f.event+' '+f.loss}
  if(t===7){en='The forest study uses structure measurements alongside satellite observations. The erosion study illustrates watershed screening. Neither validates this site.'}
  let citation=''
  if(v&&t===-1){
   const match=question.match(/year\s*([123])\b/i),index=match?Number(match[1])-1:2
   const z=study.years[index],why=z.why.ranked[0]
   const sources=[
    ['site event date location fire happened',f.event],
    ['damage decline impact loss affected area',f.loss],
    ['regained return score growth cover',facts(i,index).gain],
    ['wetness rain rainfall weather moisture climate','Rainfall in the 30-day background window was '+num(study.wet.rain)+' mm. Surface wetness was '+num(study.wet.top30)+' and root-zone wetness was '+num(study.wet.root30)+'. These are wider-area indicators.'],
    ['erosion ground soil exposed slope risk runoff',f.ground+' '+f.risk],
    ['model features estimate explain driver','Year '+(index+1)+' forecast '+num(z.why.total)+', observed '+num(z.v)+'. Largest model contribution: '+why.label+' ('+num(why.v)+').'],
    ['monitor monitoring observation season date next',f.next],
    ['plant species trees native planting','Look at the regional profile in Restoration. Verify local species with a field survey. Greenness cannot establish which species returned.']
   ]
   const hit=Lens.retrieve(question,sources)[0]
   if(hit){en=hit[1];citation=hit===sources[3]?'NASA POWER · soil.csv':source+' · Year '+(index+1)}
  }
  if(/planting|species|plants/i.test(question)){
   const profile=document.createElement('div')
   profile.innerHTML=native(i)
   en=profile.innerText||profile.textContent
   citation=profile.querySelector('a')?.href||'Local verification required'
  }
  if(!en)return show(-2,question,'I couldn’t find an answer in the available site data. Try “What does FireLens do?” or “Show evidence”.')
  const reply=en
  const refs=[source+(v?' · '+v.obs[requested+2][0]+' · '+v.split+' · Sentinel-2':i<48?' · India transfer study':' · inventory')]
  if(t===2)refs.push(ind.id);if(citation)refs.push(citation)
  const ps=t===7?(/erosion|soil/i.test(question)?[papers[1]]:/forest|structure/i.test(question)?[papers[0]]:papers):t===5?[papers[1]]:t===0||t===3?[papers[0]]:[]
  show(t,question,reply,refs,ps)
 }
 function show(t,question,reply,refs=[],ps=[]){
  const sources=refs.length?`<details><summary>Sources</summary><small>${esc(refs.join(' / '))}</small>${ps.map(([title,url])=>`<br><a href="${url}" target=_blank rel=noopener>${title}</a>`).join('')}</details>`:''
  log.insertAdjacentHTML('beforeend',`<div class=mine42>${esc(question)}</div><div class=reply42><b>FireLens</b><p>${esc(reply)}</p>${sources}</div>`)
  history.push({question,reply,refs,papers:ps});last=t;log.scrollTop=log.scrollHeight;q.value='';suggest()
 }
 function suggest(){
  const box=$('questions42');box.replaceChildren()
  q.placeholder='Ask about FireLens or this site…'
  if(!history.length)log.innerHTML='<div class=reply42><b>FireLens</b><p>'+esc('Hi! I can explain FireLens or help you explore '+loc(i)+'. What would you like to know?')+'</p></div>'
  const order=[[3,4,5],[5,6,0],[4,3,6],[0,4,2],[3,2,6],[1,7,6],[7,1,0],[6,5,3]][last]||(last===8?[1,3,5]:[8,6,1])
  for(const n of new Set([...order,...topics.keys()])){
   if(n===last)continue
   const text=topics[n],b=document.createElement('button')
   b.textContent=text;b.onclick=()=>answer(n,text);box.append(b)
  }
  box.scrollLeft=0
 }
 $('new42').onclick=()=>{recognizer?.abort();window.speechSynthesis?.cancel();history=[];last=-1;q.value='';suggest();q.focus()}
 suggest()
 $('ask42').onsubmit=e=>{
  e.preventDefault();const text=q.value.trim();if(!text)return
  const n=[/slow|regrow|recovery/i,/damage|burn/i,/india|compare/i,/graph|chart/i,/forecast|predict/i,/restor|soil|erosion/i,/evidence|source/i,/research|paper/i].findLastIndex(r=>r.test(text))
  const follow=/^(why|more|tell me more)[?.!]*$/i.test(text)
  const year=/year\s*[123]\b/i.test(text)
  answer(n>=0?n:year?4:follow&&last>=0&&last<8?[3,5,4,0,6,1,7,6][last]:n,text)
  q.focus()
 }
 $('save42').onclick=()=>download(JSON.stringify({site:loc(i),history},null,2),keyOf(i)+'-chat.json','application/json')
 $('voice42').onclick=()=>{try{recognizer=new(window.SpeechRecognition||window.webkitSpeechRecognition)();recognizer.lang='en-IN';recognizer.onresult=e=>q.value=e.results[0][0].transcript;recognizer.onerror=()=>msg.textContent='Speech unavailable. Type your question.';recognizer.start()}catch{msg.textContent='Dictation unavailable. Use the keyboard.'}}
 $('speak42').onclick=()=>{try{if(!history.length){msg.textContent='Ask a question first.';return}speechSynthesis.cancel();const line=new SpeechSynthesisUtterance(history.at(-1).reply);line.lang='en-IN';speechSynthesis.speak(line)}catch{msg.textContent='Read aloud unavailable.'}}
 if($('local42'))$('local42').onclick=()=>{d.close();Lens.open(2,sites[i])}
 cleanup=()=>{recognizer?.abort();window.speechSynthesis?.cancel()}
}
function gridPic(b,d){
 const cv=document.createElement('canvas');cv.width=cv.height=640
 const g=cv.getContext('2d'),palette=colors()
 const flags=new Set(d?.flags.map(f=>f.i)),steep=new Set(d?.steep.map(f=>f.i))
 b.grid.forEach((v,j)=>{
  const x=j%16*40,y=Math.floor(j/16)*40
  g.fillStyle=d?(v===5?'#ccc':steep.has(j)?'#cc551e':flags.has(j)?'#efbc45':'#299887'):palette[v]
  g.fillRect(x,y,38,38)
  g.fillStyle='#102337';g.font='bold 14px sans-serif';g.fillText(j,x+6,y+23)
 })
 return cv
}
async function indiaReport(i){
 const t=Object.values(india.sites)[i-40],id=t.id,f=facts(i)
 const dlg=desk('India field report','<p id="progressIndia">Preparing the five-page evidence report…</p><div hidden id="indiaDownloads"><button id="printIndia">Print / Save PDF</button><button id="saveIndia">Error CSV</button><button id="pngIndia">Image strip PNG</button></div><iframe title="India report preview" id="pdfIndia" style="height:58vh;width:100%;background:white"></iframe>')
 const pictures=await frames(i).catch(()=>null)
 if(!dlg.open)return
 if(!pictures){$('progressIndia').textContent='Images unavailable. Reopen this site to retry.';return}
 const frame=$('pdfIndia'),src='https://firelens-srm.vercel.app/#view=11&record='+i,qr=qrcode(0,'M')
 qr.addData(src);qr.make()
 const pic=(j,w)=>'<div><img width="'+w+'" src="'+pictures[j].src+'"><p>'+pictures[j].label+'</p></div>'
 const sheet=(n,title,body)=>'<section><header>FireLens AI　/　'+id+'　 /　 '+new Date().toISOString().slice(0,10)+'　 /　 '+n+' of 5</header><h1>'+title+'</h1>'+body+'</section>'
 const errors=t.metrics.map(([h,n,pre,post,ols,rf])=>'<h3>Year '+h+' · '+n+' patches</h3>'+[['Pre-fire baseline',pre],['Post-fire baseline',post],['Linear model',ols],['Random forest',rf]].map(([name,value])=>'<div class="row"><span>'+name+'</span><svg width="325" height="19"><rect width="'+Math.min(324,800*value)+'" height="18" fill="'+(name==='Random forest'?'#087760':'#92beb9')+'"/></svg> '+num(value)+'</div>').join('')).join('')
 frame.onload=async()=>{
  await Promise.allSettled([...frame.contentDocument.images].map(p=>p.decode()))
  if(!dlg.open)return
  $('progressIndia').textContent='Print on A4 with browser headers off. This site has error summaries, not local forecasts.'
  $('indiaDownloads').hidden=false
 }
 frame.srcdoc='<!doctype html><html lang="en"><meta charset="utf-8"><style>@page{size:A4;margin:14mm}body{font:16px/1.5 Arial;color:#122e3c;margin:0}section{break-after:page}section:last-child{break-after:auto}header{color:#087760;border-bottom:2px solid;padding:15px 0}h3{color:#087760}.row{display:flex;align-items:center;gap:14px;margin:10px 0}.row>div{flex:1}img{max-width:100%;border-radius:10px}span{min-width:160px}a{color:#14695c}</style>'+
 sheet(1,esc(loc(i)),'<div class=row>'+pic(1,340)+'<div>'+qr.createSvgTag(3,12)+'<br><a href="'+src+'">Open study</a><p>'+t.lat+'°, '+t.lon+'°</p></div></div><h3>NASA FIRMS</h3>'+esc(f.event)+'<h3>Evidence quality</h3>Five Sentinel-2 scenes. Black pixels were excluded. A heat cluster does not confirm a fire perimeter. We cannot compute a matched recovery score from these summary data.')+
 sheet(2,'What changed?','<div class=row>'+pic(0,305)+pic(1,305)+'</div><div class=row>'+[2,3,4].map(j=>pic(j,198)).join('')+'</div><p>Compare the same land features over time. Harvests and seasonal cover may change colour. Burn-ratio grids are unavailable here, so we omit a severity map and area estimate.</p>')+
 sheet(3,'Model transfer to India','<p>Mean absolute error in greenness units. Lower is closer. These show errors, not recovered vegetation.</p>'+errors+'<p>RF6 · FireLens 3.2.0 model bundle · Local prediction intervals are unavailable.</p>')+
 sheet(4,'Restoration screening',pic(4,390)+'<h3>Soil, rainfall and terrain</h3><p>No co-registered environmental grid is included for this location. Record slope, soil condition, recent rainfall and existing vegetation on site before planning interventions.</p><p>'+f.inspect+' '+f.next+'</p>')+
 sheet(5,'Field plan and evidence',native(i)+'<h3>Methods</h3>Models were fitted on 26 non-Indian training locations. Pre- and post-fire greenness, burn signal and moisture form the six inputs. The India transfer study evaluates prediction errors separately.<h3>Sources</h3>Sentinel-2 L2A · '+t.dates.join(', ')+'<p><a href="https://firms.modaps.eosdis.nasa.gov/">NASA FIRMS</a></p>'+papers.map(([a,u])=>'<p><a href="'+u+'">'+a+'</a></p>').join(''))+'</html>'
 $('printIndia').onclick=()=>frame.contentWindow.print()
 $('saveIndia').onclick=()=>download(['year,n,pre_mae,post_mae,linear_mae,rf_mae',...t.metrics.map(r=>r.join(','))].join('\n'),id+'-errors.csv','text/csv')
 $('pngIndia').onclick=()=>{
  const c=document.createElement('canvas');c.width=1500;c.height=350
  const g=c.getContext('2d');g.fillStyle='#092537';g.fillRect(0,0,1500,350);g.fillStyle='white';g.font='18px sans-serif'
  pictures.forEach((p,j)=>{p.draw(g,300*j,299);g.fillText(p.label,300*j+8,330,282)})
  c.toBlob(b=>download(b,id+'.png'))
 }
}

async function printable(i){
 const d=desk('Graphical report',`<p>${esc(loc(i))}</p><p id=prep42 role=status>Preparing five pages…</p><div id=actions42 hidden><button id=print42>Print / Save PDF</button><button id=csv42>Analysis CSV</button><button id=img42>Damage PNG</button></div><iframe id=proof42 title="Report preview" style="width:100%;height:57vh;background:white"></iframe>`)
 const t=sites[i],id=t.event_id,x=Lens.study(t),y=x.years[2],b=bins(t),wet=x.wet,f=facts(i),qr=qrcode(0,'M')
 const src='https://firelens-srm.vercel.app/#view=5&record='+i
 qr.addData(src);qr.make()
 const cv=gridPic(b),photos=await frames(i).catch(()=>null)
 if(!d.open)return
 const observed=[x.pre,x.post,...x.years.map(z=>z.v)],pred=x.years.map(z=>z.why.total)
 const shot=(n,w)=>photos?`<img width="${w}" src="${photos[n].src}" alt="${phases[n]}">`:'Image unavailable'
 const page=(n,label,content)=>`<section><header>FireLens AI　 /　 ${esc(id)} <span>${new Date().toISOString().slice(0,10)} UTC　 ·　 ${n} / 5</span></header><h1>${label}</h1>${content}</section>`
 const sub=(heading,text)=>`<h3>${heading}</h3><p>${esc(text)}</p>`
 const details=`<div class="pair"><div>${shot(1,350)}<p>Post-fire · ${t.obs[1][0]}</p></div><div>${qr.createSvgTag(3,12)}<br><a href="${src}">Open this site</a><h2>${y.score??'—'} / 100</h2>${classify(y.score)}</div></div>`
 const frame=$('proof42')
 frame.onload=async()=>{
  if(!d.open)return
  await Promise.allSettled([...frame.contentDocument.images].map(x=>x.decode()))
  if(!d.open)return
  $('prep42').textContent='Choose A4 portrait. Turn off browser headers and footers.'+(photos?'':' Satellite images unavailable.')
  $('actions42').hidden=false
 }
 frame.srcdoc=`<!doctype html><html lang=en><meta charset=utf-8><title>FireLens AI · ${id}</title>
 <style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{color:#143942;font:15px/1.44 Arial,sans-serif;margin:0;background:white}section{width:184mm;max-width:100%;margin:0 auto;break-after:page;padding:8px 0}section:last-child{break-after:auto}header{color:#006856;font-weight:700;letter-spacing:1px;border-bottom:2px solid;padding-bottom:12px}span{float:right}h1{line-height:1.18;font-size:31px}h2{font-size:30px}h3{margin:16px 0 4px;color:#006758}p{margin:4px 0 10px}.pair{display:flex;gap:20px;align-items:center}.pair>div{flex:1}img{max-width:100%;border-radius:10px}a{color:#036956}td,th{padding:8px;text-align:left;border-bottom:1px solid #acc}table{width:100%;border-collapse:collapse}small{font-size:13px}.plot42{margin:16px auto} @media screen{section{padding:24px;border-bottom:8px solid #d6ece8}}</style>
 ${page(1,esc(loc(i)),details+sub('Event',f.event)+sub('Key finding',f.gain)+sub('Observation quality',t.rows.length+' of 256 eligible squares. '+x.group.length+' matched loss squares. '+t.paired_valid_pct+'% paired valid pixels. Greenness cannot establish species recovery.')+`<p>${t.latitude}°, ${t.longitude}° · Sentinel-2 · ${t.split} · RF6 / FireLens 3.2.0 model bundle</p>`)}
 ${page(2,'Before and after the fire',`<div class=pair>${[0,1].map(n=>`<div>${shot(n,290)}<p>${phases[n]} · ${t.obs[n][0]}</p></div>`).join('')}</div><h3>Burn signal · ${b.area} of flagged squares</h3><div class=pair><div><img src="${cv.toDataURL()}"></div><div>${labels.map((l,j)=>`<p><svg width="20" height="14"><rect width="16" height="14" fill="${colors()[j]}"/></svg>${l} · ${b.counts[j]}</p>`).join('')}</div></div><p>Burn ratio drop thresholds 0.10 / 0.27 / 0.44 / 0.66. Each numbered square covers 10.24 ha. The flagged footprint is not a mapped fire perimeter.</p>`)}
 ${page(3,'Recovery and forecast',`<div class=pair>${[2,3,4].map(n=>`<div>${shot(n,200)}<p>${t.obs[n][0]}</p></div>`).join('')}</div>${plot(observed,[x.pre,x.post,...pred])}<p>Solid teal · observed greenness　 /　 dashed amber · random forest</p><table><tr><th>Year</th><th>Observed</th><th>Forecast</th><th>Patch error radius</th></tr>${pred.map((v,j)=>`<tr><td>${j+1}</td><td>${num(observed[j+2])}</td><td>${num(v)}</td><td>±${[.207,.326,.211][j]}</td></tr>`).join('')}</table><p>Test patch coverage by year was 76.8%, 95.1% and 82.0%. These empirical radii describe individual patches, not confidence intervals on site averages.</p><p>${x.group.length?'Matched squares with initial loss and all annual observations.':'No matched group. Available site means may use different squares.'}</p>`)}
 ${page(4,'Ground conditions and terrain',`<div class=pair><div><img src="${gridPic(b,x).toDataURL()}"></div><div><h3>Estimated exposure</h3><p>Orange · flagged and steep<br>Gold · other exposure flags<br>Teal · no flag<br>Grey · unavailable</p><p>${f.ground}</p><p>${f.risk}</p></div></div><h3>Monthly rainfall · NASA POWER</h3>${rainPlot(id)}<p>30 days ending at fire date · Rain ${wet.rain} mm · Elevation ${wet.dem} m<br>Surface wetness ${num(wet.top30)} · Root zone ${num(wet.root30)}</p>${sub('Restoration checks',f.inspect)+sub('Possible constraints',f.limits)}`)}
 ${page(5,'Field plan and sources',sub('Next observation',f.next)+native(i)+sub('How the score works','Among squares losing ≥0.10 greenness units with three comparable years, average the capped fraction of mean loss regained and the share regaining ≥80%. The result is experimental.')+sub('Model and limits','The random forest uses greenness, burn ratio and plant moisture before and after fire. We split by study location. Satellite indicators and regional rainfall are screening tools. Verify species, slope and erosion in person.')+`<h3>Evidence</h3><p>Sentinel-2 L2A · ${esc(t.obs.map(r=>r[1]).join(' / '))}</p><p><a href="https://power.larc.nasa.gov/">NASA POWER</a> · <a href="https://firms.modaps.eosdis.nasa.gov/">NASA FIRMS</a></p>${papers.map(([n,u])=>`<p><a href="${u}">${n}</a></p>`).join('')}`)} </html>`
 $('print42').onclick=()=>frame.contentWindow.print()
 $('img42').onclick=()=>cv.toBlob(blob=>download(blob,id+'-damage.png'))
 $('csv42').onclick=()=>download(['site,square,dNBR,category,year1_observed,year2_observed,year3_observed,year1_prediction,year2_prediction,year3_prediction',...b.grid.map((v,j)=>{
  const r=t.rows.find(r=>r[0]===j)
  return [id,j,b.values[j],labels[v],...(r?[...r.slice(7,10),...[0,1,2].map(h=>predict(r,h,4))]:Array(6).fill(''))].join(',')
 })].join('\n'),id+'-analysis.csv','text/csv')
}
function rainPlot(id){
 const data=weather3[id][0],max=Math.max(1,...data.map(r=>r[3]))
 return `<svg viewBox="0 0 640 170" width="100%">${data.map((r,j)=>`<rect x="${j*630/data.length}" y="${140-135*r[3]/max}" width="${600/data.length}" height="${135*r[3]/max}" fill="#178388"/>`).join('')}<text y="163">${data[0][0]}　　 Peak ${max} mm　　 ${data.at(-1)[0]}</text></svg>`
}
function open(i,j){
 if(!records5[i])return
 if(j===0)return timeline(i)
 if(j===1)return heat(i)
 if(j===2)return desk('Restoration plan',summary(i)+report(i))
 if(j===3)return copilot(i)
 if(j===4)return i<40?printable(i):indiaReport(i)
}
let solar=false
try{solar=localStorage.flSun==='1';document.body.classList.toggle('big42',localStorage.flSize==='1')}catch{}
return {mount,search,card,open,classify,report,solar,entered:false,facts,bins}
})()
