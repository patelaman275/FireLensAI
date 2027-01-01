 
let chart3,observer3,phase3=1,view3='RGB',field3=0,stage3=1,entry3=0,yr3=3,selected3=-1,angle3=.61
const escape3=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icon3=d=>`<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`
const icons3=['M3 4h18v16H3ZM12 4v16M6 10l3 2-3 2m12-4-3 2 3 2','M4 5h16M4 12h16M4 19h16','M3 20h18M6 16v-6m6 6V4m6 12v-4','M4 4h16v16H4zM8 8h8M8 12h8M8 16h4','M2 15l6-6 5 5 8-9m-6 0h6v6','M5 3h10l4 4v14H5ZM9 11h6m-6 4h5','M12 2C14 8 4 9 5 16a7 7 0 0 0 14-2l-3-6-1 5Z','M5 3l15 9-15 9Z','M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17','M12 2Q0 16 7 20Q12 24 17 20Q24 16 12 2Z','M3 12a9 9 0 1 1 9 9M12 6v6l4 2M3 6v6h5','M12 22Q-3 5 12 2Q27 5 12 22ZM10 9h4','M4 14v6h16v-6M12 16V3M6 9l6-6 6 6','M3 20Q5 3 21 4Q20 20 3 20ZM3 20l12-10','M3 3h7v8H3ZM14 3h7v5h-7ZM14 12h7v9h-7ZM3 15h7v6H3Z','M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5','M4 21V3l15 5-15 5','M3 4h18v16H3zM3 9h18M9 9v11','M12 2l9 4v6q-1 6-9 10Q4 18 3 12V6ZM8 12l3 3 5-6','M3 17h15a4 4 0 0 0 0-8A7 7 0 0 0 5 11q-5 2-2 6','M2 20L9 6l4 7 3-5 6 12Z','M3 10h18M12 2v20M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0']
icons3[22]='M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3ZM12 6v15'
function nav3(){
 if(chart3){chart3.dispose();chart3=null}
 observer3?.disconnect()
}
const launch3=(i,label)=>`<button onclick="navigate(${i})">${label||pages[i]} ↗</button>`
const change3=(h)=>`<div class="row section3"><div><small>${s.country}　 /　 ${s.split} partition</small><h1>${h}</h1></div>${selectSite()}</div>`
function evidence3(){
 const r=rec.sites[s.event_id]
 return `<div class="grid"><article><h2>Return to pre-fire greenness</h2><p>${r.n} patches with NDVI loss ≥ 0.10 and dNBR ≥ 0.27. The median is calculated separately for each date.</p>${table(['Year','Valid patches','Median recovered'],r.series.map(([h,n,p])=>[h,n,p+'%']))}<p>Recovery = (later − post) / (pre − post). Values can exceed 100%. Green cover can return before trees mature.</p></article><article><h2>Time to sustained recovery</h2><p>${r.prob?`Estimated share meeting 90% of the lost NDVI for two successive annual observations</p><div class="fig3">${F(100*r.prob[0],1)}% <em>by year 2</em>　${F(100*r.prob[1],1)}% <em>by year 3</em></div>`:'Insufficient qualifying patches with complete follow-up.</p>'}<p>Survival forest · estimates averaged over eligible patches with follow-up through year 3. Unconfirmed patches are right-censored at year 3.</p><h2>Local comparison</h2><p>${r.pairs?r.pairs+' matches · '+F(r.adjust)+' mean adjusted NDVI change.':'No suitable low-change matches.'} Nearest low-change patches matched on initial greenness and elevation, with replacement. These proxies cannot establish causation.</p></article></div>`
}
function home3(){
 const r=rec.sites[s.event_id],avg=i=>mean(s.rows.map(x=>x[i]).filter(x=>x!=null))
 return `<div class="row section3"><div><small>Sentinel-2 imagery　 /　 Location ${s.event_id.slice(-3)}</small><h1>${title(s)}</h1>${pin4(s.event_id,s.latitude,s.longitude)}<span>${s.start_anchor} — ${s.end_anchor}　 ·　 ${s.latitude}°, ${s.longitude}°</span></div><div class=row>${selectSite()}${launch3(12,'Upload images')}${launch3(5,'Report')}</div></div>
 <div class="deck3"><section class="scene3"><img id=right3 alt="Selected acquisition"><img id=left3 alt="Pre-fire acquisition"><div id=split3><b>‹ ›</b></div><input id=slider3 aria-label="Compare images" type=range value=45 oninput="swipe3(this.value)"><b class=before3>Before　${s.obs[0][0]}</b><b class=after3>${times[phase3]}　${s.obs[phase3][0]}</b><div class=dock3>${['RGB','NDVI','NBR','NDMI'].map(m=>`<button class="${m===view3?'on':''}" onclick="switchLayer3(this,'${m}')" title="${terms4[m][0]}">${m}</button>`).join('')}</div><div id=loading3 role=status>Loading imagery…</div></section>
 <article class=story3><div class=row><h2>Vegetation trajectory</h2><small>NDVI</small></div><div class=fig3>${F(avg(1),2)} <em>before</em>　→　${F(avg(2),2)} <em>after</em></div><div id=trend3></div><div class=row><span>Year 3 observed</span><b>${F(avg(9))}</b></div><hr><div class=row><span>Year 3 linear forecast</span><b>${F(mean(s.rows.map(x=>predict(x,2,2))))}</b></div><p>All ${s.rows.length} eligible patches. Hover for observed and predicted values.</p><div class=row>${launch3(0,'Inspect patches')}${launch3(10,'Play timeline')}</div></article></div>
 <div class="track3">${times.slice(1).map((n,i)=>`<button class="${phase3===i+1?'on':''}" onclick="phase3=${i+1};render()"><i></i>${n} <span>${s.obs[i+1][0]}</span></button>`).join('')}</div>
 ${bookmarks3()}${evidence3()}<article><div class=row><h2>Additional annual imagery</h2><a href="data/years.csv" download>Scene audit ↓</a>${launch3(16,'Priorities')}</div>${table(['Year relative to fire','Acquisition','Mean NDVI','Sentinel-2 scene'],r.history)}<p>Scene means use eligible patches. Historical dates are shown separately from the immediate pre-fire reference.</p><h2>Seasonally matched NDVI difference</h2>${r.seasonal.length?table(['Year','Prior dates','Patches','Median difference'],r.seasonal):'<p>No pre-fire observations within the matching window.</p>'}<p>Later NDVI minus the median of historical observations within 45 calendar days of the anniversary, for impact-screened patches. A positive number means higher greenness.</p></article>`
}
function swipe3(x){el('left3').style.clipPath=`inset(0 ${100-x}% 0 0)`;el('split3').style.left=x+'%'}
async function drawHome3(){
 const id=s.event_id,avg=i=>mean(s.rows.map(x=>x[i]).filter(x=>x!=null)),a=el('left3'),b=el('right3')
 loadPair3(id,a,b,view3,phase3)
 try{
 chart3=echarts.init(el('trend3'),null,{renderer:'svg'})
 const color=getComputedStyle(document.body).getPropertyValue('--muted')
 chart3.setOption({animation:!lite8&&!matchMedia("(prefers-reduced-motion: reduce)").matches,animationDuration:580,textStyle:{color},tooltip:{trigger:'axis',valueFormatter:x=>F(x)},legend:{bottom:2,textStyle:{color}},grid:{left:37,right:19,bottom:60,top:20},xAxis:{type:'category',data:['Pre','Post','1 yr','2 yr','3 yr'],axisLabel:{color,interval:0}},yAxis:{type:'value',axisLabel:{color},splitLine:{lineStyle:{color:'#99aaaa40'}}},series:[{name:'Observed',type:'line',symbolSize:8,data:[1,2,7,8,9].map(avg),color:'#19ac86',areaStyle:{color:'#19ac861a'}},{name:'Linear forecast',type:'line',symbolSize:7,data:[null,avg(2),...[0,1,2].map(h=>mean(s.rows.map(x=>predict(x,h,2))))],lineStyle:{type:'dashed'},color:'#ef8954'}]})
 observer3=new ResizeObserver(()=>chart3?.resize());observer3.observe(el('trend3'))
 }catch{
  el('trend3').textContent='Chart unavailable. You can still compare both images.'
  chart3?.dispose()
  chart3=null
 }
}
function switchLayer3(button,layer){
 const left=el('left3'),right=el('right3')
 if(layer===view3&&!el('loading3'))return
 view3=layer
 for(const item of button.parentElement.children)item.classList.toggle('on',item===button)
 const detail=document.querySelector('.track3 + .explain4')
 if(detail)detail.outerHTML=explain4(layer==='RGB'?'NDVI':layer)
 const status=document.createElement('div')
 status.id='loading3'
 status.setAttribute('role','status')
 status.textContent='Loading imagery…'
 if(el('loading3'))el('loading3').replaceWith(status)
 else left.parentElement.append(status)
 loadPair3(s.event_id,left,right,layer,phase3)
}
async function loadPair3(id,a,b,layer,phase){
 const message=el('loading3')
 const request=sceneData(id)
 const slow=setTimeout(()=>{if(message.isConnected)message.textContent='Still loading both images…'},2500)
 try{
  const data=await request
  if(!message.isConnected)return
  const urls=[data['0'+layer],data[phase+layer]]
  if(!urls.every(url=>typeof url==='string'&&url.length))throw Error('Incomplete pair')
  await Promise.all(urls.map(url=>{const image=new Image();image.src=url;return image.decode()}))
  if(!message.isConnected)return
  a.src=urls[0];b.src=urls[1]
  a.alt='Before fire · '+layer
  b.alt=times[phase]+' · '+layer
  swipe3(el('slider3').value)
  message.remove()
 }catch(err){
  if(!message.isConnected)return
  a.removeAttribute('src');b.removeAttribute('src')
  if(cache.get(id)===request)cache.delete(id)
  if(message.isConnected)sceneError(message,err)
 }finally{clearTimeout(slow)}
}


function priority3(){
 let data=Array(256).fill(null)
 for(let r of s.rows){
  const loss=r[1]-r[2],burn=r[3]-r[4],now=r[6+yr3]
  if(now==null||loss<.1||burn<.27)continue
  const ratio=(now-r[2])/loss
  data[r[0]]=ratio<.3&&burn>=.44?3:ratio<.6?2:ratio<.9?1:0
 }
 return data
}
function inspect3(flag){
 const a=indices3[s.event_id][0],v=flag?priority3():a[field3>=12?field3+12:field3+12*stage3]
 const valid=v.filter(x=>x!=null).sort((x,y)=>x-y),q=p=>valid[Math.floor((valid.length-1)*p)],min=q(.05),max=q(.95)
 const colors=['#2aa782','#dbc86c','#f28a42','#c53852'],labels=['Monitor','Watch','High','Priority']
 const shade=x=>x==null?'#34464d':flag?colors[x]:`hsl(${Math.round(16+150*Math.min(1,Math.max(0,(x-min)/(max-min||1))))} 55% 49%)`
 return change3(flag?'Restoration screening':'Spectral explorer')+`<div class=grid><article><div class=row><h2>${flag?'Field review priority':bands3[field3]}</h2>${flag?`<select onchange="yr3=+this.value+1;render()">${opts(['Year 1','Year 2','Year 3'],yr3-1)}</select>`:`<select onchange="field3=+this.value;render()">${opts(bands3.map(k=>simple4?terms4[k][1]+' · '+k:k),field3)}</select>`}</div>
 ${!flag&&field3<12?tabs(['Before','After'],stage3?'After':'Before',i=>'stage3='+i):''}
 <div class=cells3>${v.map((x,j)=>`<button aria-label="Patch ${j}" title="Patch ${j} · ${x==null?'Excluded':flag?labels[x]:x}" style="background:${shade(x)}" onclick="selected3=${j};render()" class="${selected3===j?'pick3':''}"></button>`).join('')}</div>
 <p>${flag?'Green → yellow → orange → red':`Orange ${F(min)} → green ${F(max)} · 5th to 95th percentile`} · Grey is excluded.</p></article>
 <article><small>${valid.length} / 256 patches</small><h2>${selected3<0?'Select a patch':'Patch '+selected3+'　 /　 '+(v[selected3]==null?'Excluded':flag?labels[v[selected3]]:F(v[selected3],4))}</h2>
 ${flag?table(['Priority','Patches','Rule'],['≥90%','60–90%','Below 60% unless priority','Below 30% and dNBR ≥0.44'].map((x,i)=>[labels[i],valid.filter(j=>j===i).length,x]))+`<p>Screen only locations with NDVI loss ≥0.10, dNBR ≥0.27 and an observed annual value. These project thresholds flag areas to inspect. A site visit is needed before prescribing restoration.</p>`:table(['Patch medians','Value'],[['Low',F(q(0))],['Median',F(q(.5))],['High',F(q(1))]])+`<p>Each cell summarizes 16 × 16 pixels at 20 m. At least 128 valid pixels are required. Change indices compare both dates. RdNBR uses a 0.001 denominator floor before the square root.</p>`}
 ${selected3>=0?table(['Index','Pre','Post'],[0,4,5].map(j=>[bands3[j],F(a[j][selected3]),F(a[j+12][selected3])])):''}
 <div class=tabs><button id=saveGrid3>Export grid ↓</button>${launch3(flag?20:16)}</div></article></div>`
}
function saveGrid3(){
 const rows=page===16?priority3():indices3[s.event_id][0][field3>=12?field3+12:field3+12*stage3]
 saveText(['grid,row,col,value',...rows.map((v,j)=>[j,Math.floor(j/16),j%16,v].join(','))].join('\n'),s.event_id+'-'+(page===16?'priority-year'+yr3:bands3[field3]+'-'+(field3>=12?'change':stage3?'post':'pre'))+'.csv')
}
function atlas3(){
 const [k,n,x,y,d,c,len,count,img]=registry[entry3]
 return `<small>Separate reference collection</small><h1>Fire inventory</h1>${stats([['Locations',registry.length,'90 fires · 104 clusters'],['Scene records',counts[1].toLocaleString(),'Sentinel-2 catalogue'],['Severity patches',counts[0].toLocaleString(),'MTBS reference only'],['India',32,'MODIS clusters · 2020']])}<div class=grid><article><input class=wide id=filter3 placeholder="Search country, incident or ID" oninput="filterRegistry3(this.value)"><div class=scroll style="height:420px" id=list3></div></article><article><small>${escape3(c.replace('_',' '))}　 /　 ${d}</small><h2>${escape3(n)}</h2>${pin4(k,y,x)}<p>${escape3(k)} · ${F(y,4)}°, ${F(x,4)}°</p>${img?`<img style="image-rendering:pixelated;width:100%;max-width:256px" alt="MTBS severity preview" src="data:image/webp;base64,${img}"><p>Green, yellow, orange and red show MTBS classes 1–4. Dark pixels are excluded. The 15.36 km annual window may contain neighbouring fires. ${count} eligible label patches.</p>`:`<p>NASA FIRMS thermal detections grouped by date and 0.1° grid, filtered to confidence ≥70. A cluster does not confirm wildfire cause or perimeter.</p>`}<p>${len} Sentinel‑2 catalogue hits, capped at 100 per site. These scene IDs are separate from processed images.</p><div class=tabs><button onclick="locate3(${y},${x})">Locate on map ↗</button><a href="data/acquisitions.csv" download>Scenes ↓</a><a href="data/severity_patches.csv" download>Labels ↓</a></div></article></div>`
}
let filterValue3=''
function filterRegistry3(q){
 filterValue3=q;el('filter3').value=q
 el('list3').innerHTML=registry.map(([k,n,x,y,d,c],i)=>[k,n,c,...places4[k]].join(' ').toLowerCase().replaceAll('_',' ').includes(q.toLowerCase().replaceAll('_',' '))?`<button class="record3 ${i===entry3?'on':''}" onclick="entry3=${i};render()"><b>${clean4(places4[k][0])} · ${escape3(n)}</b><span>${escape3(c)} · ${d}</span></button>`:'').join('')||'No matching locations'
}
function locate3(){earthTarget=48+entry3;navigate(8)}
function evaluate3(){
 return `<small>Held-out evaluation　 /　 NDVI error</small><h1>Model evidence</h1><article><h2>What changes after six months?</h2>${table(['Forecast issued','Model','Year 1 MAE','Year 2 MAE','Year 3 MAE'],[['Immediate','Linear',...rec.runs[2][1].map(x=>F(x[0],4))],['Immediate','Ridge · spectral',...ridge3[0]],['Immediate','Ridge + SoilGrids',...ridge3[1]],...boost3.map(([n,...z])=>['Immediate',n,...z.map(x=>F(x,4))]),['Day 180','CNN + GRU',...fusion.map(x=>F(x[1],4))],['Day 180','GRU',...temporal.gru.map(x=>F(x[2],4))]])}<p>The ridge pair tests 40 additional soil attributes with training-only imputation and scaling. The convolutional branch reads paired multispectral patches. The recurrent branch sees six monthly NDVI bins and availability indicators. Scores are pooled by patch. Use Model lab for the original baselines.</p></article><div class=grid><article><h2>Linear feature comparison</h2>${tabs(['12 months','24 months','36 months'],yr3*12+' months',i=>'yr3='+(i+1))}${table(['Inputs','MAE','Site MAE','95% interval'],rec.runs.map(([n,z])=>{let [p,m,l,h]=z[yr3-1];return [n,F(p),F(m),F(l)+' – '+F(h)]}))}<p>2,000 bootstrap resamples of seven held-out sites. Intervals refer to the site mean. Model choices informed by this benchmark need a fresh external test.</p></article>
 <article><h2>Paired U-Net · macro F1</h2>${table(['Fire','Forest','U-Net','Paired'],sites.slice(35).map(r=>[r.event_source,F(contextData[r.event_id].mtbs.f1),F(unet[r.event_id].f1),F(paired[r.event_id].f1)]))}<p>Shared first encoder block with a signed feature difference. Each fold tests on one fire and learns from four others.</p>${launch3(6,'View maps')}</article></div><article><h2>Time to sustained recovery</h2><p>Survival forest concordance ${F(rec.concordance)} on ${rec.test} test patches out of ${rec.n} eligible patches. Higher concordance indicates better ordering of recovery times. Annual confirmation has only two possible event times, so this metric cannot resolve monthly differences.</p><a href="data/duration.csv" download>Download duration records ↓</a></article>`
}


function climate3(){
 const [v,soil]=weather3[s.event_id]
 return change3('Soil profile & climate')+`<article><div class=row><h2>Monthly conditions</h2><button onclick="saveText('month,root,top,rain_mm,temp_C\\n'+weather3[s.event_id][0].join('\\n'),'weather.csv')">Export CSV ↓</button></div><div id=trend3></div><p>NASA POWER · 1,461 days per site. First and last months can be partial. Post-fire weather is retrospective and excluded from the immediate model.</p></article>
 <article><h2>SoilGrids · estimated profile</h2>${soil.length?table(['Property','Unit','0–5 cm','5–15','15–30','30–60','60–100'],soil.map(([n,u,...v])=>[({soc:'Organic carbon',bdod:'Bulk density',clay:'Clay',silt:'Silt',sand:'Sand',phh2o:'pH in water',cec:'Cation exchange',nitrogen:'Nitrogen'})[n],escape3(u),...v.map(x=>x??'—')])):'No profile available.'}<p>ISRIC estimates at the site centre. These are baseline soil characteristics. No site-specific soil damage measurement is implied.</p></article>
 `+scenario9()
}
function weatherPlot3(){
 simulate9()
 const v=weather3[s.event_id][0],color=getComputedStyle(document.body).getPropertyValue('--muted')
 chart3=echarts.init(el('trend3'),null,{renderer:'svg'})
 chart3.setOption({animation:!lite8&&!matchMedia("(prefers-reduced-motion: reduce)").matches,animationDuration:580,tooltip:{trigger:'axis'},legend:{bottom:0,textStyle:{color}},grid:{top:18,left:40,right:45,bottom:65},xAxis:{type:'category',data:v.map(r=>r[0]),axisLabel:{color}},yAxis:[{type:'value',max:1,axisLabel:{color}},{type:'value',axisLabel:{color}}],series:['Root zone','Surface','Rain (mm)'].map((n,i)=>({name:n,type:i===2?'bar':'line',yAxisIndex:i===2?1:0,color:['#00a283','#de9241','#6198d466'][i],data:v.map(r=>r[i+1])}))})
 observer3=new ResizeObserver(()=>chart3?.resize());observer3.observe(el('trend3'))
}
function topo3(){
 const [a,d,c]=indices3[s.event_id]
 return change3('Terrain & exposure')+`<div class=grid><article><div class=row><h2>Elevation model</h2><select id=layer3 onchange="paint3()"><option>Elevation</option><option>dNBR</option><option>Erosion screen</option></select></div><canvas id=relief3 width=850 height=620 style="width:100%"></canvas><label>Rotate terrain<input id=angle3 class=wide type=range min=0 max=628 value=${Math.round(angle3*100)} oninput="paint3()"></label><p>32 × 32 aggregated DEM · ${Math.min(...d.flat())}–${Math.max(...d.flat())} m · exaggerated height. Erosion screening multiplies slope grade by positive dNBR. Darker orange means greater relative concern. Grey marks missing change data.</p></article>
 <article><h2>Land cover</h2>${table(['Class','Window share'],Object.entries(c).map(([k,v])=>[({10:'Tree cover',20:'Shrubland',30:'Grassland',40:'Cropland',50:'Built-up',60:'Bare land',70:'Snow',80:'Water',90:'Wetland',95:'Mangrove',100:'Moss'})[k]||'Other',v+'%']))}<p>Land cover describes the full satellite window. It can postdate the incident.</p><h2>Local context</h2><p>Look up GBIF records and mapped OpenStreetMap features within a small box around this point. Counts indicate recorded presence, not verified damage or casualties.</p><button onclick="exposure3()">Query online sources</button><p id=expo3 aria-live=polite></p></article></div>`
}
function paint3(){
 const ctx=el('relief3').getContext('2d'),[a,z]=indices3[s.event_id],lo=Math.min(...z.flat()),hi=Math.max(...z.flat()),m=el('layer3').selectedIndex
 angle3=+el('angle3').value/100
 const c=Math.cos(angle3),d=Math.sin(angle3),rot=(x,y)=>[(x-15.5)*c-(y-15.5)*d,(x-15.5)*d+(y-15.5)*c],h=(x,y)=>(z[y][x]-lo)/Math.max(hi-lo,1)
 const faces=[]
 for(let y=0;y<31;y++)for(let x=0;x<31;x++)faces.push([x,y,rot(x,y)[1]])
 ctx.clearRect(0,0,850,620)
 for(let [x,y] of faces.sort((a,b)=>a[2]-b[2])){
 const b=a[24][(y>>1)*16+(x>>1)],slope=Math.hypot(z[y][x+1]-z[y][x],z[y+1][x]-z[y][x])/160
 const v=m===0?h(x,y):Math.min(1,Math.max(0,b*(m===1?1.4:slope*6)))
 ctx.fillStyle=m&&b==null?'#78858b':`hsl(${m?155-145*v:183-123*v},${m?68:43}%,${m?44:27+45*v}%)`
 const canvas=ctx.canvas,px=canvas.pix,idx=4*(32*y+x)
 if(m>=3&&m<=5)ctx.fillStyle=px?'rgb('+px.slice(idx,idx+3).join(',')+')':'#85949b'
 if(m===6){const val=canvas.forecast?.get((y>>1)*16+(x>>1));ctx.fillStyle=val==null?'#828e94':'hsl('+Math.max(0,Math.min(145,val*160))+' 50% 44%)'}
 const sun=+el('sun8').value*Math.PI/180
 const shade=Math.min(.52,Math.max(0,((z[y][x+1]-z[y][x])*Math.cos(sun)+(z[y+1][x]-z[y][x])*Math.sin(sun))/210))
 ctx.strokeStyle=ctx.fillStyle;ctx.beginPath()
 for(let [i,j] of [[x,y],[x+1,y],[x+1,y+1],[x,y+1]]){
 let [u,w]=rot(i,j);ctx.lineTo(425+18*u,355+9*w-125*h(i,j)*el("height8").value/100)}
 ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle="rgba(0,0,0,"+shade+")";ctx.fill()
 }
}
async function exposure3(){
 const x=s.longitude,y=s.latitude,box=[y-.01,x-.01,y+.01,x+.01].join(','),o=el('expo3')
 o.textContent='Looking up mapped features…'
 const q=`[out:json][timeout:15];(way[building](${box});way[highway](${box});nwr[boundary=protected_area](${box}););out count;`
 const res=await Promise.allSettled([`https://api.gbif.org/v1/occurrence/search?decimalLatitude=${y-.01},${y+.01}&decimalLongitude=${x-.01},${x+.01}&limit=0`,'https://overpass-api.de/api/interpreter?data='+encodeURIComponent(q)].map(async u=>(await fetch(u,{signal:AbortSignal.timeout(20000)})).json()))
 o.textContent='GBIF occurrence records · '+(res[0].value?.count??'unavailable')+' / OpenStreetMap buildings, road ways and protected boundaries · '+(res[1].value?.elements?.[0]?.tags?.total??'unavailable')
}
function lookup3(){
 return `<article><div class=tabs><button onclick="resetShape3();sketch3=true;el('shapeText3').textContent='Click the map to add points'">Draw polygon</button><button onclick="resetShape3()">Clear</button><button onclick="boundary3()">GeoJSON ↓</button></div><p id=shapeText3></p><h2>Find satellite acquisitions</h2><p>Click a point on the atlas or enter a coordinate pair. The search covers a small area around the point. Catalogue access requires internet.</p><div class=tabs><label>Latitude <input id=lat3 type=number min=-90 max=90 step=any value="${s.latitude}"></label><label>Longitude <input type=number id=lon3 min=-180 max=180 step=any value="${s.longitude}"></label><input type=date id=date3 aria-label="Target date" value="${s.end_anchor}"><button class=primary onclick="search3()">Find scenes</button></div><div id=matches3></div></article>`
}
function point3(y,x){el('lat3').value=(+y).toFixed(5);el('lon3').value=(+x).toFixed(5)}
async function search3(){
 const x=el('lon3').valueAsNumber,y=el('lat3').valueAsNumber,d=el('date3').valueAsNumber,m=el('matches3')
 if(!Number.isFinite(x+y+d)||Math.abs(x)>179.98||Math.abs(y)>89.98){m.textContent='Check coordinates and date.';return}
 const date=n=>new Date(d+n*86400000).toISOString()
 m.textContent='Searching Earth Search…'
 try{
 const a=await (await fetch(`https://earth-search.aws.element84.com/v1/search?collections=sentinel-2-l2a&bbox=${shape3.length>=3?poly3.getBounds().toBBoxString():[x-.01,y-.01,x+.01,y+.01].join(',')}&datetime=${date(-30)}/${date(30)}&limit=50`,{signal:AbortSignal.timeout(20000)})).json()
 m.innerHTML=a.features.length?table(['Date','Tile cloud','Scene'],a.features.sort((x,y)=>x.properties['eo:cloud_cover']-y.properties['eo:cloud_cover']).slice(0,10).map(f=>[escape3(f.properties.datetime.slice(0,10)),F(f.properties['eo:cloud_cover'],1)+'%',`<a target=_blank rel=noopener href="https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/${encodeURIComponent(f.id)}">${escape3(f.id)}</a>`]))+`<p>Showing up to ten candidates. Use aligned, masked six-band clips in GeoTIFF analysis.</p>`:'No results within 30 days.'
 }catch{m.textContent='Catalogue unavailable. Use the bundled Fire inventory.'}
}
function assist3(){
 return change3('Site briefing')+`<article><h2>Ask about this site</h2><p>Local explanations generated from the selected window and measured results.</p><div class=tabs>${['What changed?','What influenced the model?','Is recovery sustained?','Which model performed best?'].map((n,i)=>`<button onclick="answer3(${i})">${n}</button>`).join('')}</div><p id=reply3 class=note></p><div class=tabs>${launch3(5)}${launch3(16)}<button onclick="window.print()">Print briefing</button></div></article>${evidence3()}`
}
function answer3(i){
 const k=s.event_id,r=rec.sites[k],e=soilData.sites[k]
 el('reply3').textContent=[`Mean NDVI changed by ${F(mean(s.rows.map(a=>a[2]-a[1])))} across ${s.rows.length} patches. ${r.n} met the initial loss screen.`, `The expanded model used ${F(e.rain,1)} mm of prior rainfall and ${F(e.root30)} root-zone wetness along with spectral inputs. See Soil & climate for XGBoost contributions. The values do not prove causality.`,r.prob?`The survival forest estimates ${F(100*r.prob[1],1)}% confirmation by year three for the eligible subset. Greenness alone does not establish forest maturity.`:'Insufficient eligible observations for the duration model.',`Among our two day-180 neural models, CNN-GRU had lower pooled test MAE at all three horizons. Results for this specific site can differ.`][i]
}


let shape3=[],poly3,sketch3=false
function mapPoint3(e){
 let {lat,lng}=e.latlng
 if(!sketch3){point3(lat,lng);L.popup().setLatLng(e.latlng).setContent('Point selected · search below').openOn(mapInstance);return}
 if(shape3.length>49)return
 shape3.push([lat,lng])
 if(poly3)poly3.remove()
 poly3=L.polygon(shape3,{color:'#ef8546',interactive:false}).addTo(mapInstance)
 let c=poly3.getBounds().getCenter();point3(c.lat,c.lng)
 el('shapeText3').textContent=shape3.length+' vertices · search uses the enclosing rectangle'
}
function resetShape3(){
 shape3=[];poly3?.remove();poly3=null;sketch3=false
 el('shapeText3').textContent='Click a location or draw a boundary.'
}
function boundary3(){
 if(shape3.length<3){el('shapeText3').textContent='Add at least three points.';return}
 let coords=shape3.concat([shape3[0]]).map(([a,b])=>[b,a])
 saveText(JSON.stringify({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[coords]}}),'study-area.geojson')
}
function mark3(){
 try{
 const k=saved5(),a=JSON.parse(localStorage.getItem(k)||'[]'),key=s.event_id
 localStorage.setItem(k,JSON.stringify(a.includes(key)?a.filter(x=>x!==key):[key,...a]))
 render()
 }catch{alert('Local storage unavailable.')}
}
function bookmarks3(){
 let a=[]
 try{a=JSON.parse(localStorage.getItem(saved5())||'[]')}catch{}
 return '<div class=tabs><button onclick="mark3()">'+(a.includes(s.event_id)?'★ Saved locally':'☆ Save site')+'</button>'+sites.map((r,i)=>a.includes(r.event_id)?'<button onclick="s=sites['+i+'];grid=-1;navigate(14)">'+title(r)+'</button>':'').join('')+'</div>'
}
function report3(){
 return '<article><div class=row><h2>Image evidence · '+title(s)+'</h2><button onclick="window.print()">Save as PDF</button></div><div class=pair3>'+['0RGB','1RGB','change'].map((n,j)=>'<figure><img data-evidence="'+n+'" alt="Satellite scene"><figcaption>'+[s.obs[0][0],s.obs[1][0],'dNBR'][j]+'</figcaption></figure>').join('')+'</div><p>Sentinel-2 · '+s.obs[0][1]+' / '+s.obs[1][1]+'. Weather from NASA POWER. Annual greenness is a proxy for vegetation condition.</p></article>'
}
async function loadReport3(){
 const id=s.event_id
 try{
 const imgs=typeof photos==='undefined'?await(await read('media/'+id+'.json')).json():photos[id]
 if(id===s.event_id)document.querySelectorAll('[data-evidence]').forEach(x=>x.src=imgs[x.dataset.evidence])
 }catch{document.querySelectorAll('[data-evidence]').forEach(x=>x.alt='Scene unavailable')}
}
if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{})
function compareSensors3(){
 const key=sites[fire].event_source,v=thermal3['event_00'+(fire-34)]
 return '<article><h2>Independent sensor check · '+key+'</h2>'+table(['Landsat 8 stage','Date','NDVI','Valid %'],landsat3.filter(r=>r[0]===key).map(r=>r.slice(1)))+'<p>Separate California imagery. The footprint, grid and acquisition dates can differ from the Sentinel-2 experiment. Counts below are repeated thermal observations inside the fire perimeter.</p>'+table(['MODIS','VIIRS S-NPP','VIIRS JPSS-1'],[[v.modis,v['viirs-snpp'],v['viirs-jpss1']]])+'</article>'
}
function demo3(){
 return '<article><h2>April demonstration · extended study</h2><p>Begin at Australia 027. Drag the divider, switch to NDVI and choose year 3. Compare the immediate pre-fire estimate with the seasonal baseline. Explain why green cover can recover faster than trees.</p><div class=tabs>'+[14,15,16,19,20,17,18,12].map(i=>launch3(i)).join('')+'</div><p>Use the two GeoTIFFs in science/event_027. Expect 247 eligible patches and 741 forecast rows. Export the result before opening the site report. The original benchmark tour follows.</p></article>'
}
