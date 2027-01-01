let mapInstance,playTimer,tick=0,horizon=0,indiaIndex=0
const selectSite=()=>''
const heading=(h,caption)=>'<div class=row><div><small>'+caption+'</small><h1>'+h+'</h1></div>'+selectSite()+'</div>'
function terrain(){
 return '<small>40 benchmark sites · India extension</small><h1>Study atlas</h1><div class=row><p>Choose a marker to explore the satellite observations. Green shows benchmark sites and amber shows Indian transfer sites.</p><button id=loadLive onclick="liveEvents()">Fetch NASA events</button></div><div id=atlas></div><p id=eventNote>Offline land outlines · Natural Earth. The optional online layer shows NASA EONET event points, including prescribed fires where reported.</p><div id=firelist></div>'
}
function showAtlas(){
 const m=mapInstance=L.map('atlas',{minZoom:1,maxZoom:16,worldCopyJump:true}).setView([24,9],1)
 L.geoJSON(land,{style:{color:'#537d84',weight:.8,fillColor:'#326066',fillOpacity:.92}}).addTo(m)
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:16})
 L.control.layers({}, {'Street map (online)':tiles}).addTo(m)
 const marker=(x,y,amber,title,code)=>L.circleMarker([+x,+y],{radius:6,weight:1,color:'white',fillColor:amber?'#ef9854':'#48dba8',fillOpacity:.97}).bindPopup('<b>'+title+'</b><p>'+x+'°, '+y+'°</p><button onclick="'+code+'">View site →</button>').addTo(m)
 sites.forEach((r,i)=>marker(r.latitude,r.longitude,false,title(r),'go('+i+')'))
 Object.values(india.sites).forEach((r,i)=>marker(r.lat,r.lon,true,place4(r.id),'indiaIndex='+i+';page=11;render()'))
}
async function liveEvents(){
 const note=el('eventNote'),m=mapInstance,b=el('loadLive')
 b.disabled=true;note.textContent='Loading public NASA EONET observations…'
 try{
 const js=await (await fetch('https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&limit=100',{signal:AbortSignal.timeout(15000)})).json()
 let n=0
 for(let item of js.events){
  const g=item.geometry.filter(g=>g.type==='Point').at(-1);if(!g)continue
  const [x,y]=g.coordinates
  const text=document.createElement('span');text.textContent=item.title+' · '+g.date.slice(0,10)
  L.circleMarker([y,x],{color:'#ff6a55',radius:4,weight:2}).bindPopup(text).addTo(m);n++
 }
 note.textContent=n+' open NASA EONET event points in red · fetched '+new Date().toLocaleString()+'. Includes prescribed fires. These are event records, not live fire boundaries.'
 b.textContent='Layer added'
 }catch{note.textContent='NASA feed unavailable. The study atlas remains available.';b.disabled=false}
}
const lin=(w,r)=>w.slice(1).reduce((z,c,i)=>z+c*r[i],w[0])
function fullVector(r){let a=soilData.sites[s.event_id];return r.slice(1,7).concat(soilData.features.slice(6).map(f=>a[f]))}
function enhanced(r,h){return lin(soilData.coefs[h],fullVector(r))}
function soil(){
 const k=s.event_id,e=soilData.sites[k],r=s.rows
 let pred=[0,1,2].map(h=>mean(r.map(x=>enhanced(x,h))))
 let explain=soilData.expl[k][horizon],order=soilData.features.map((f,i)=>[f,explain[i]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
 return heading('Soil and recovery','Environmental experiment')+
 stats([['Root zone',F(e.root30),'30-day wetness'],['Surface',F(e.top30),'30-day wetness'],['Root zone',F(e.root90),'90-day wetness'],['Rainfall',F(e.rain,1)+' mm','30 days before end']])+
 `<div class=grid><article><h2>How does soil change the estimate?</h2><p>${title(s)} · whole-window mean NDVI</p>
 ${table(['Months','OLS','Expanded','Observed'],pred.map((p,h)=>[12*(h+1),F(mean(r.map(x=>predict(x,h,2)))),F(p),F(mean(r.map(x=>x[h+7]).filter(x=>x!=null)))]))}
 <div class=note>Adding wetness, weather and elevation increased average error on the seven test sites. The six-index forecast remains the default comparison. Wetness is a modelled NASA POWER grid value, not a field measurement.</div>
 <h2 style="margin-top:18px">Patch error bands</h2><p>For each horizon we took the 90th percentile of absolute validation residuals for the expanded model. The table shows how often these bands covered observations in testing.</p>
 ${table(['Months','Half-width','Test coverage'],soilData.interval.map(([q,c],h)=>[12*(h+1),'± '+F(q),F(100*c,1)+'%']))}
 <p>These are empirical patch bands. They do not guarantee 90% coverage at a new site.</p></article>
 <article><h2>XGBoost contributions</h2><p>Mean TreeSHAP contributions across all eligible base patches. Contributions sum with the baseline to the XGBoost forecast.</p>${tabs(['12 mo','24 mo','36 mo'],(horizon+1)*12+' mo',i=>'horizon='+i)}
 <p>Baseline ${F(explain.at(-1))} · Forecast ${F(explain.reduce((a,b)=>a+b,0))}</p>
 ${table(['Input','Magnitude','NDVI'],order.map(([n,x])=>[n,'<i class=line style="background:'+(x<0?'#dd885a':'#22a67c')+';width:'+Math.abs(90*x/(order[0][1]||1))+'px"></i>',F(x,4)]))}
 </article></div><div class=tabs><a href="data/soil.csv" download>Soil and weather CSV ↓</a><button onclick="page=2;render()">Compare models →</button></div>`
}
function moreLab(){
 return `<article class=section><h2>Environmental ablation</h2><p>Soil adds three soil wetness means to OLS. Climate adds historical rainfall, temperature and elevation. All combines these groups. Extra Trees and XGBoost use all twelve features.</p>
 ${table(['Method','12 mo MAE','24 mo MAE','36 mo MAE'],['OLS','Soil','Climate','All','Extra','XGB'].map(n=>[n,...soilData.bench.filter(r=>r[0]===part&&r[2]===n).map(r=>F(r[4],5))]))}
 <div class=tabs><a href="data/expanded.csv" download>Experiment metrics ↓</a></div>
 <h2>Leave one country out</h2><p>Separate refits on four countries using all available partitions, evaluated on the fifth. Each pair shows spectral OLS / expanded OLS MAE.</p>
 ${table(['Country','Year 1','Year 2','Year 3'],[...new Set(sites.map(x=>x.country))].sort().map(c=>[c,...soilData.loco.filter(r=>r[0]==c).map(r=>F(r[2])+' / '+F(r[3]))]))}</article>
 <div class=grid><article><h2>Additional forecast dates</h2><p>Linear fits with the paired spectral inputs. Targets use the closest eligible observation within 20% of the horizon or 35 days, whichever is shorter. Test results only.</p>${table(['Days','Train','Test','Sites','MAE'],temporal.linear.map(([d,n,m,c,e])=>[d,n,m,c,F(e)]))}</article>
 <article><h2>Day 180 update · GRU</h2><p>This recurrent model sees six 30-day bins of NDVI and availability through day 180. Its later issue date gives it more information than the immediate forecast.</p>${table(['Months','Test','MAE','RMSE'],temporal.gru.map(([h,n,m,r])=>[12*h,n,F(m),F(r)]))}</article></div>`
}
function playback(){
 return heading('Recovery timeline','Sentinel-2 · additional observations')+`<div class=grid><article><canvas id=frames width=128 height=128></canvas><div class=row><span>−1</span><div class=legend style="background:linear-gradient(90deg,#152441,#ab7653,#ede5b8,#43a16d,#063c36)"></div>1</div></article>
 <article><h2>${title(s)}</h2><p id=frameStatus>Loading NDVI frames…</p><input disabled type=range min=0 max="${contextData[s.event_id].obs.length-1}" value=0 class=wide id=seek aria-label="Acquisition date"><div class=tabs><button disabled id=play class=primary>Play timeline</button><select id=speed aria-label="Playback speed"><option value=1000>1×</option><option value=500>2×</option><option value=250>4×</option></select></div><p>Each frame comes from an actual satellite acquisition. The time between frames varies. Dark cells are missing. Previews aggregate 20 m pixels to 40 m.</p><div class=scroll style="max-height:320px">${table(['Acquired','NDVI','Valid'],contextData[s.event_id].obs.map(r=>[r[0],F(r[1]),r[2]+'%']))}</div></article></div><article><h2>Early and intermediate forecasts</h2><p>Whole-site mean NDVI estimated from the pre- and post-fire pair using separate linear models. These estimates are independent of the playback date.</p>${table(['Days after anchor','Predicted NDVI','Benchmark test MAE'],temporal.linear.map(([d,n,m,c,e,w])=>[d,F(mean(s.rows.map(r=>lin(w,r.slice(1,7))))),F(e)]))}</article>`
}
async function loadFrames(){
 const id=s.event_id,rows=contextData[id].obs,frame=el('frames'),status=el('frameStatus'),play=el('play'),seek=el('seek'),speed=el('speed')
 try{
 let url='assets/t'+Math.floor(sites.indexOf(s)/4)+'.json'
 const image=new Image;image.src=(await (await read(url)).json())[id];await image.decode()
 if(!frame.isConnected)return
 function update(){let i=+seek.value,r=rows[i];frame.getContext('2d').drawImage(image,i%6*128,Math.floor(i/6)*128,128,128,0,0,128,128);status.textContent=r[0]+'   ·   NDVI '+F(r[1])+'   ·   '+r[2]+'% valid   ·   '+(i+1)+' / '+rows.length}
 function run(){clearInterval(playTimer);playTimer=setInterval(()=>{seek.value=(+seek.value+1)%rows.length;update()},+speed.value)}
 play.disabled=seek.disabled=false;seek.oninput=update;play.onclick=()=>{if(playTimer){clearInterval(playTimer);playTimer=null;play.textContent='Play timeline'}else{run();play.textContent='Pause'}};speed.onchange=()=>{if(playTimer)run()};update()
 }catch{status.textContent='Frames unavailable. Reload to try again.'}
}
let indiaPhase=1, indiaSplit=50
const indiaLabels=['Before fire','After fire','Year 1','Year 2','Year 3']
function slideIndia(value){
 indiaSplit=Number(value)
 el('indiaPair').style.setProperty('--cut',indiaSplit+'%')
 el('indiaRange').setAttribute('aria-valuetext',indiaSplit+'% before fire, '+(100-indiaSplit)+'% '+indiaLabels[indiaPhase])
}
function chooseIndiaDate(index){
 const r=Object.values(india.sites)[indiaIndex]
 if(index===0){el('indiaRange').value=100;slideIndia(100);return}
 indiaPhase=index
 el('indiaLater').src=r.images[index]
 el('indiaLater').alt=indiaLabels[index]+' '+r.dates[index]
 el('indiaDate').textContent=indiaLabels[index]+' · '+r.dates[index]
 document.querySelectorAll('.indiaDates button[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.phase)===index)))
 if(indiaSplit===100){el('indiaRange').value=50;indiaSplit=50}
 slideIndia(indiaSplit)
}
function indiaViewer(r){
 return `<div class="indiaViewer">
 <div id="indiaPair" style="--cut:${indiaSplit}%">
 <img id="indiaLater" src="${r.images[indiaPhase]}" alt="${indiaLabels[indiaPhase]} ${r.dates[indiaPhase]}">
 <img class="indiaBefore" src="${r.images[0]}" alt="Before fire ${r.dates[0]}">
 <div class="indiaLine" aria-hidden="true"><span>‹ ›</span></div>
 <span class="indiaTag">Before fire · ${r.dates[0]}</span><span class="indiaTag" id="indiaDate" aria-live="polite">${indiaLabels[indiaPhase]} · ${r.dates[indiaPhase]}</span>
 <input id="indiaRange" type="range" min="0" max="100" value="${indiaSplit}" aria-label="Compare satellite images before and after fire" oninput="slideIndia(this.value)">
 </div>
 <div><h3>Compare satellite images</h3><p>Drag the divider to compare the same ground on two dates. Choose a later image to see how the area changed.</p>
 <div class="indiaDates">${r.images.map((image,i)=>`<button type="button" onclick="chooseIndiaDate(${i})" ${i?'data-phase="'+i+'" aria-pressed="'+(i===indiaPhase)+'"':'title="Show the full before-fire image"'}><img src="${image}" alt=""><span>${indiaLabels[i]}<time>${r.dates[i]}</time></span></button>`).join('')}</div>
 <button class="indiaReset" onclick="el('indiaRange').value=50;slideIndia(50)">Centre divider</button></div></div>`
}
function compareIndia(){
 const all=Object.values(india.sites),r=all[indiaIndex]
 const results=a=>table(['Months','Patches','Pre','Post','OLS','RF6'],a.map(([h,n,...v])=>[h*12,n,...v.map(z=>F(z,4))]))
 return `<small>Geographic transfer · 2021–2024</small><h1>India study</h1>
 <p>Eight 2021 FIRMS detection clusters • 40 Sentinel-2 scenes • 1,759 paired patches. Models fitted on the original 26 training windows were evaluated without fitting to India.</p>
 ${tabs(all.map(x=>clean4(places4[x.id][0])),clean4(places4[r.id][0]),i=>'indiaIndex='+i)}
 <article><div class=row><h2>${clean4(places4[r.id][1])} · India</h2>${pin4(r.id,r.lat,r.lon)}<span class=pill>${r.hotspots} detections · ${r.start} – ${r.end}</span></div>
 ${indiaViewer(r)}
 <p>Black pixels were excluded. Detection clusters can include agricultural or managed fires. They do not establish incident boundaries or fire cause.</p></article>
 <div class=grid><article><h2>Selected site · MAE</h2>${results(r.metrics)}</article><article><h2>All Indian sites · pooled MAE</h2>${results(india.bench)}</article></div>
 <div class=note>OLS had the lowest error at years one and two. RF6 led at year three. Targets are patch means on valid pixels near each anniversary. A dash indicates no eligible targets.</div>`
}
function unetLab(){
 const k=sites[fire].event_id,f=unet[k]
 return `<div class=grid><article><h2>U-Net · F1 ${F(f.f1)}</h2><img class=wide style="image-rendering:pixelated;margin-top:12px" src="assets/${k}.png" alt="Held-out U-Net segmentation"></article><article><h2>Which model transfers better?</h2><p>Macro F1 by held-out fire. Mean intersection over union (IoU) is reported for U-Net.</p>
 ${table(['Held out','Forest','U-Net','Mean IoU'],sites.slice(35).map(x=>[x.event_source,F(contextData[x.event_id].mtbs.f1),F(unet[x.event_id].f1),F(unet[x.event_id].iou)]))}
 <p>A two-level U-Net trains on 64 × 64 crops from the other four sites for 160 updates per fold. Both models use the same valid reference pixels. The image shows a saved held-out prediction. Five fires provide limited evidence for geographic transfer.</p></article></div>`
}
function carbon(){
 return `<small>Optional scenario calculator</small><h1>Combustion estimate</h1><div class=grid><article><h2>Enter verified inputs</h2><p>Use an independent burned-area measurement and vegetation-specific parameters. No spectral category is automatically treated as burned area.</p>
 <form id=emissions oninput="computeCarbon()">${['Burned area (hectares)','Dry fuel load (tonnes per hectare)','Carbon fraction (0–1)','Combustion completeness (0–1)'].map((v,i)=>`<label>${v}<input type=number min=0 ${i>1?'max=1':''} step=any required></label>`).join('')}</form></article><article><h2>Potential CO₂ mass</h2><h1 id=estimate>—</h1><p>Area × dry fuel × carbon fraction × combustion completeness × 44/12.</p><div class=note>This mass balance assumes all combusted carbon becomes CO₂. It excludes non-CO₂ gases, soil losses and later uptake. It is a user-defined scenario, not a verified emissions inventory.</div></article></div>`
}
function computeCarbon(){
 const a=[...el('emissions').querySelectorAll('input')],v=a.reduce((z,x)=>z*x.valueAsNumber,44/12)
 el('estimate').textContent=a.every(x=>x.validity.valid)&&Number.isFinite(v)?F(v,2)+' t CO₂':'—'
}
function upload(){
 return `<small>Local processing · no file transfer</small><h1>Analyze a new image pair</h1>
 <div class=grid><article><h2>Aligned multispectral GeoTIFFs</h2><p>Use two cloud-masked 20 m UTM rasters on the same grid. Both must contain blue, green, red, NIR, SWIR1 and SWIR2 in that order. Use positive reflectances with any additive offset removed. Use the sample pair in science/event_027 for rehearsal.</p>
 <form id=pair>${['Before','After'].map(v=>`<label>${v}<input type=file required class=wide style="margin:6px 0 16px" accept=".tif,.tiff"></label>`).join('')}</form>
 <button class=primary id=calc onclick="processPair()">Compute forecasts</button><p id=diagnostic aria-live=polite></p>
 <p>Limit 48 MB per file and 1024 × 1024 pixels. Both dimensions must be divisible by 16. Choose trusted files only. Check band order and acquisition dates before proceeding.</p></article><article id=pairOut><h2>Forecast by patch</h2><p>Each 320 m patch needs 192 shared valid pixels. The analysis returns five forecasts per year plus initial spectral change. Files stay in this browser.</p></article></div>`
}
async function openRaster(file){
 if(!file||file.size>48000000||!/[.]tiff?$/i.test(file.name))throw Error('Select two GeoTIFF files under 48 MB each.')
 const tif=await GeoTIFF.fromBlob(file),im=await tif.getImage(),w=im.getWidth(),h=im.getHeight(),cp=im.getGeoKeys()?.ProjectedCSTypeGeoKey
 if(!((cp>=32601&&cp<=32660)||(cp>=32701&&cp<=32760))||im.getSamplesPerPixel()!==6||w<16||h<16||w>1024||h>1024||w%16||h%16)throw Error('Expected six bands, UTM and dimensions divisible by 16 up to 1024 pixels.')
 const [dx,dy]=im.getResolution()
 if(dx!==20||dy!==-20||im.getFileDirectory().ModelTransformation)throw Error('Use an unrotated north-up grid with 20 m pixels.')
 let meta=await im.getGDALMetadata()
 for(let i=0;i<6;i++){
 const tag=(await im.getGDALMetadata(i))?.DESCRIPTION
 if(tag&&tag.toLowerCase()!==['blue','green','red','nir','swir1','swir2'][i])throw Error('Band metadata differs from the required band order.')
 }
 return {w,h,key:JSON.stringify([w,h,cp,im.getOrigin()]),nodata:im.getGDALNoData(),bands:await im.readRasters()}
}
function pixel(img,i){
 let b=img.bands
 for(let j=0;j<6;j++)if(!(b[j][i]>0)||!Number.isFinite(b[j][i])||b[j][i]===img.nodata)return null
 const n=b[3][i]
 return [2,5,4].map(j=>(n-b[j][i])/(n+b[j][i]))
}
async function processPair(){
 const info=el('diagnostic'),out=el('pairOut'),button=el('calc'),files=[...el('pair').querySelectorAll('input')].map(x=>x.files[0])
 button.disabled=true;info.innerHTML='<progress max=100></progress> Reading satellite bands…';out.textContent=''
 try{
 const a=await openRaster(files[0]),b=await openRaster(files[1])
 info.textContent='Checking image grids…'
 if(a.key!==b.key)throw Error('Extent, grid or CRS differs. Align the rasters before comparing.')
 const data=[],csv=['grid_id,months,pre_ndvi,post_ndvi,dnbr,Pre,Post,OLS,RF2,RF6']
 for(let y=0;y<a.h;y+=16){
  info.innerHTML='<progress max="'+a.h+'" value="'+y+'"></progress> Extracting features and running forecasts · '+Math.round(y/a.h*100)+'%'
  for(let x=0;x<a.w;x+=16){
   let r=[y/16*a.w/16+x/16,0,0,0,0,0,0],n=0
   for(let j=y;j<y+16;j++)for(let i=j*a.w+x;i<j*a.w+x+16;i++){
    let pre=pixel(a,i),post=pixel(b,i)
    if(!pre||!post)continue
    for(let z=0;z<3;z++){r[2*z+1]+=pre[z];r[2*z+2]+=post[z]}n++
   }
   if(n<192)continue
   for(let k=1;k<7;k++)r[k]=+(r[k]/n).toFixed(5)
   const forecasts=[0,1,2].map(h=>[0,1,2,3,4].map(m=>predict(r,h,m)))
   forecasts.forEach((p,h)=>csv.push([r[0],12*(h+1),r[1],r[2],r[3]-r[4],...p].join(',')))
   data.push({r,forecasts})
  }
  await new Promise(resolve=>setTimeout(resolve,0))
 }
 info.textContent='Preparing the prediction map…';await new Promise(r=>setTimeout(r,0))
 if(!data.length)throw Error('No patches meet the 192-pixel requirement.')
 info.textContent=data.length+' eligible patches · '+3*data.length+' forecast rows'
 out.innerHTML='<h2>Year 1 · RF6 NDVI</h2><canvas id=userMap width='+a.w/16+' height='+a.h/16+'></canvas><p>Dark grey is excluded. Green indicates higher forecast NDVI. This output has no independent accuracy score for your location.</p>'+table(['Months','OLS','RF2','RF6'],[0,1,2].map(h=>[(h+1)*12,...[2,3,4].map(i=>F(mean(data.map(x=>x.forecasts[h][i]))))]))+'<button id=pairCSV>Download prediction CSV ↓</button>'
 const c=out.querySelector('canvas'),ctx=c.getContext('2d');ctx.fillStyle='#303934';ctx.fillRect(0,0,c.width,c.height)
 for(const {r,forecasts} of data){ctx.fillStyle='hsl('+Math.max(0,Math.min(145,forecasts[0][4]*160))+' 47% 45%)';ctx.fillRect(r[0]%c.width,Math.floor(r[0]/c.width),1,1)}
 out.querySelector('button').onclick=()=>saveText(csv.join('\n'),'image-forecast.csv')
 }catch(e){info.textContent='Analysis stopped. '+e.message}finally{button.disabled=false}
}
function saveText(text,filename){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}

