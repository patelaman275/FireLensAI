const el=id=>document.getElementById(id),names=['Pre','Post','OLS','RF2','RF6'],times=['Pre-fire','Post-fire','Year 1','Year 2','Year 3'],pages=['Analysis','Locations','Model lab','Data & methods','Predict','Site report','Severity','Review tour','Map','Soil & climate','Watch changes','India study','Upload images','Carbon estimate','Overview','Satellite layers','Vegetation recovery','Fire inventory','Model results','Climate lab','Terrain 3D','Ask about a site','Word guide']
let page=14,s=sites[26],mode='RGB',right=1,model=4,part='test',grid=-1,rows,pr
function predict(r,h,m){
 if(m===5)return enhanced(r,h)
 if(m<2)return r[m+1]
 let f=models[h][m-2]
 if(m===2)return f.slice(1).reduce((v,c,i)=>v+c*r[i+1],f[0])
 let sum=0
 for(const [l,b,j,t,y] of f){
  let i=0
  while(l[i]>=0)i=Math.fround(r[1+j[i]])<=t[i]?l[i]:b[i]
  sum+=y[i]
 }
 return sum/f.length
}
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,F=(x,n=3)=>x==null?'—':Number(x).toFixed(n)
const opts=(a,i)=>a.map((v,k)=>`<option value="${k}" ${k==i?'selected':''}>${v}</option>`).join('')
const tabs=(a,v,fn)=>`<div class=tabs>${a.map((x,k)=>`<button class="${x===v?'on':''}" onclick="${fn(k,x)};render()">${x}</button>`).join('')}</div>`
const table=(h,r)=>`<div class=scroll><table><thead><tr>${h.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${r.map(x=>'<tr>'+x.map(y=>'<td>'+y+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
const stats=a=>'<div class=stats>'+a.map(([x,y,z])=>`<article><small>${x}</small><b>${y}</b>${z}</article>`).join('')+'</div>'
const title=x=>name4(x)
function go(i){s=sites[i];page=0;grid=-1;mode="RGB";right=1;render();window.scrollTo(0,0)}
function graph(o,p){
 const all=o.concat(p).filter(v=>v!=null),lo=Math.min(0,...all),hi=Math.max(.8,...all),Y=v=>180-155*(v-lo)/(hi-lo)
 let svg='<svg viewBox="0 0 460 217" aria-label="Mean NDVI by observation stage">'
 for(let i=0;i<5;i++){let y=25+i*38.75;svg+=`<path d="M43 ${y}H440" stroke="#dee5df"/><text x="0" y="${y+4}" fill="#637670" font-size="12">${F(hi-(hi-lo)*i/4,2)}</text><text x="${57+i*91}" y="207" font-size="12" fill="#48635f" text-anchor="middle">${times[i]}</text>`}
 for(let [a,c] of [[o,'#107462'],[[null,o[1],...p],'#d96329']]){
 a.forEach((v,i)=>{if(v==null)return;let x=57+i*91,y=Y(v)
 if(a[i-1]!=null)svg+=`<path d="M${x-91} ${Y(a[i-1])}L${x} ${y}" stroke="${c}" stroke-width="3" stroke-dasharray="${a===o?'none':'6 4'}"/>`
 svg+=`<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="white"><title>${F(v)}</title></circle>`})
 }
 return svg+'</svg>'
}
function analysis(){
 rows=s.rows.filter(r=>grid<0||r[0]===grid)
 pr=rows.map(r=>[0,1,2].map(h=>predict(r,h,model)))
 let avg=i=>mean(rows.map(r=>r[i]).filter(v=>v!=null)),o=[1,2,7,8,9].map(avg),p=[0,1,2].map(h=>mean(pr.map(r=>r[h])))
 let path='images/'+s.event_id,change=mode==='dNBR',patch=mode==='Patches',single=change||patch
 return `<div class=row><div><small>Sentinel-2 • ${s.split} partition</small><h1>${title(s)}</h1>${s.start_anchor} – ${s.end_anchor} · <a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/?mlat=${s.latitude}&mlon=${s.longitude}#map=11/${s.latitude}/${s.longitude}">${s.latitude}°, ${s.longitude}° ↗</a></div><div class=row><button onclick="page=5;render()">View report</button></div></div>
 ${stats([['NDVI before',F(o[0]),s.obs[0][0]],['NDVI after',F(o[1]),s.obs[1][0]],['Change in NDVI',F(o[1]-o[0]),'Post minus pre'],['Mean dNBR',F(avg(3)-avg(4)),grid<0?rows.length+' eligible patches':'Patch '+grid]])}
 <div class=grid><article><div class=row><h2>Satellite comparison</h2><small>5.12 × 5.12 km</small></div>
 ${tabs(['RGB','NDVI','NBR','NDMI','dNBR','Patches'],mode,(i,x)=>"mode='"+x+"';grid=-1")}
 <div class=map>${single?(patch?'<canvas id="patches" width=256 height=256></canvas>':`<img alt="NBR difference" data-layer="change">`):`<img alt="Comparison date" data-layer="${right}${mode}"><img id=left alt="Pre-fire" data-layer="0${mode}" style="clip-path:inset(0 50% 0 0)"><label style="left:10px">Before · ${s.obs[0][0]}</label><label style="right:10px">${s.obs[right][0]}</label><div id=bar style="left:50%"></div><input aria-label="Reveal before image" type=range value=50 oninput="el('left').style.clipPath='inset(0 '+(100-this.value)+'% 0 0)';el('bar').style.left=this.value+'%'">`}</div>
 ${single?'':tabs(times.slice(1),times[right],i=>'right='+(i+1))}
 ${patch?`<p>Green to red indicates increasing dNBR. Click an eligible square to inspect a 320 m patch. Grey squares lack paired data.</p><button onclick="grid=-1;render()">All patches</button>`:mode==='RGB'?'<p>Drag the divider to compare dates. Black pixels indicate missing data.</p>':`<div class=row>−1 <span class=legend style="background:linear-gradient(90deg,${change?'#093e48,#51b0a0,#f4edce,#e76d34,#631e32':'#152441,#ab7653,#ede5b8,#43a16d,#063c36'})"></span> +1</div><p>${change?'Pre minus post NBR. Red indicates larger declines. Values beyond ±1 saturate. This is a spectral change map.':'Dark pixels indicate missing data.'}</p>`}
 </article><article><div class=row><h2>Vegetation recovery</h2><select aria-label="Forecast model" onchange="model=+this.value;render()">${opts(['Pre-fire baseline','Post-fire baseline','Linear regression','Forest · NDVI','Forest · 6 features','Soil + climate · OLS'],model)}</select></div>
 <p>${grid<0?'Site average':'Patch '+grid} · <b class=good>● Observed</b> &nbsp; <b class=accent>┄ ${(names[model]||'Expanded')} forecast</b></p>
 ${graph(o,p)}
 ${table(['Horizon','Observed','Forecast','MAE','Pairs'],p.map((v,h)=>{let e=rows.flatMap((r,i)=>r[h+7]==null?[]:[Math.abs(pr[i][h]-r[h+7])]);return [(h+1)*12+' mo',F(o[h+2]),F(v),F(mean(e)),e.length]}))}
 <div class=note>Predictions use all ${rows.length} selected patches. Observations and errors use available targets at each date. Lines connect annual estimates. NDVI measures greenness, which can return before tree cover recovers. ${s.split==='train'?'<b>Training site. These errors are in-sample.</b>':''}</div>
 <hr><div class=row><h2>Scene inventory</h2><button class=primary onclick="downloadCSV()">Export forecasts ↓</button></div>
 ${table(['Stage','Acquired','Valid pixels'],s.obs.map(([d,id,v],i)=>[times[i],`<span title="${id}">${d}</span>`,F(v,1)+'%']))}
 </article></div>`
}
function draw(){
 let c=el('patches'),ctx=c.getContext('2d')
 ctx.fillStyle='#303c42';ctx.fillRect(0,0,256,256)
 for(let r of s.rows){let x=r[0]%16*16,y=Math.floor(r[0]/16)*16
 ctx.fillStyle='hsl('+(110-140*(r[3]-r[4]))+' 54% 49%)';ctx.fillRect(x,y,15,15)
 if(grid===r[0]){ctx.strokeStyle='white';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,13,13)}}
 c.onclick=e=>{let n=Math.floor(e.offsetY/c.clientHeight*16)*16+Math.floor(e.offsetX/c.clientWidth*16);if(s.rows.some(r=>r[0]===n)){grid=n;render()}}
}
function downloadCSV(){
 let csv=['site,grid_id,split,model,months,predicted_ndvi,observed_ndvi',...rows.flatMap((r,i)=>pr[i].map((v,h)=>[s.event_id,r[0],s.split,(names[model]||'Expanded'),12*(h+1),v,r[h+7]].join(',')))].join('\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=s.event_id+'-'+(names[model]||'Expanded')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function catalog(){return `<h1>Locations</h1><p>Select Explore to open one of the 40 study locations.</p><div class=tabs><select aria-label="Filter locations by country" id=cat5 onchange="filter5()"><option value="">All five forecast countries</option>${[...new Set(sites.map(x=>x.country))].sort().map(x=>'<option>'+x+'</option>').join('')}</select><input id=find5 placeholder="Search 40 sites" oninput="filter5()"></div><article style="margin-top:14px">${table(['Site','Anchor date','Partition','Patches','Coverage',''],sites.map((x,i)=>[title(x)+"<br>"+place4(x.event_id)+" · "+x.event_id.slice(-3),x.end_anchor,x.split,x.rows.length,x.paired_valid_pct+'%',`<button onclick="go(${i})">Explore →</button>`]))}</article>`}
function lab(){return `<h1>Model lab</h1><p>Each horizon uses its own fit on 26 training sites. Lower MAE and RMSE indicate smaller errors.</p>${tabs(['validation','test'],part,(i,x)=>"part='"+x+"'")}<article>${table(['Model','Months','Patches','MAE','RMSE','R²','Site MAE'],scores.filter(r=>r[0]===part).map(([a,h,m,n,...v])=>[m,h*12,n,...v.map(x=>F(x,5))]))}<p>Pre and Post carry forward the respective observation. OLS uses least squares. RF2 uses two NDVI observations. RF6 and OLS also include paired NBR and NDMI.</p><a href="data/results.csv" download>Download metrics</a></article>`}
function methods(){return `<h1>Data & methods</h1>${stats([['Sites',sites.length,'5 countries'],['Core observations',sites.length*5,'Sentinel-2 L2A'],['Patches',sites.reduce((n,s)=>n+s.rows.length,0),'320 m resolution'],['Follow-up','36 months','Three anniversaries']])}<div class=grid><article><h2>From reflectance to greenness</h2><p>The original 20 m rasters contain six bands. NDVI compares near infrared with red, NBR with SWIR2 and NDMI with SWIR1. Each index divides the difference by the sum. We average each index within a patch using at least 192 shared valid pixels. Anniversary targets need 128 valid pixels.</p><p>Coordinates mark sampling points. Each window may include unburned land or water. FIRMS clusters can belong to the same incident. Positive dNBR alone cannot establish burn severity.</p></article><article><h2>Research files</h2><p>Sites 031 and 034 share one training–validation scene. Validation site 014 shares two target scenes with test site 017. No training scene ID appears in test. Results describe these sites and do not establish transfer to independent fires.</p><div class=tabs>${['events','core','results'].map(n=>`<a href="data/${n}.csv" download>${n}.csv ↓</a>`).join('')}</div></article></div><article style="margin-top:16px">FireLens AI · Research demonstration<p>Sources · NASA POWER, USGS/USFS MTBS, Copernicus DEM GLO-30, NASA MCD64A1.061 and ESA WorldCover 2020 v100 (CC BY 4.0, modified Copernicus Sentinel data, DOI 10.5281/zenodo.5571936).</p><p>21CSP401L Major Project · AI-Based Wildfire Impact and Vegetation Recovery Assessment Using Multitemporal Satellite Imagery</p></article>`}
function navigate(i){page=i;render();window.scrollTo(0,0)}
function render(){try{draw9();tools9();extra11();simplify13();if([0,5,16].includes(page)){
 const section=document.createElement('section')
 section.className='brief16';section.id='brief16'
 el('app').append(section)
 if(page===16){
  const select=el('area15')
  if(selected3>=0&&exposed15(s).some(r=>r[0]===selected3))select.value=String(selected3)
  show15(select.value)
  if(selected3>=0&&!select.value)section.innerHTML='<h2>Square '+selected3+'</h2><p>This square falls outside the exposed-ground study. The chart above covers all flagged squares. Choose one from the menu above to see its analysis.</p>' 
 }else if(page===0&&grid>=0){
  section.innerHTML=brief16(s,exposed15(s).filter(r=>r[0]===grid),'Square '+grid+' · Exposed ground check')
 }
 else section.innerHTML=brief16(s,exposed15(s),'Squares with signs of exposed ground')
}if(page===5)visualReport38();Lens.mount()}catch(err){fail9(err)}}
function draw9(){
 clearInterval(playTimer);playTimer=null;if(mapInstance){mapInstance.remove();mapInstance=null}
 if(page!==0)analysis()
 nav3();location5()
 el('app').innerHTML=[analysis,catalog,()=>lab()+moreLab(),methods,custom,()=>environment()+report3()+evidence3(),()=>severity()+compareSensors3()+unetLab()+'<article><h2>Paired U-Net · '+sites[fire].event_source+'</h2><img style="width:min(100%,340px)" alt="Paired segmentation" src="assets/paired'+sites[fire].event_id+'.png"><p>Macro F1 '+F(paired[sites[fire].event_id].f1)+' · same reference colours as above</p></article>' ,()=>demo3()+guide()+'<article><h2>Extended experiments</h2><p>Compare the two recovery forecasts under Soil &amp; climate. Inspect the actual dates behind the time series. Check the results on eight Indian detection clusters separately. Finish by processing the two example GeoTIFFs from science/event_027.</p><div class=tabs><button onclick="navigate(9)">Soil</button><button onclick="navigate(10)">Timeline</button><button onclick="navigate(11)">India</button><button onclick="navigate(12)">GeoTIFFs</button></div></article>',earthPage,soil,playback,compareIndia,upload,carbon,home3,()=>inspect3(false),()=>regrowth15()+inspect3(true),atlas3,evaluate3,climate3,topo3,assist3,dictionary4][page]()
 if(page===5)loadReport3()
 if(page===14)drawHome3()
 if(page===15||page===16)el('saveGrid3').onclick=saveGrid3
 if(page===17)filterRegistry3(filterValue3)
 if(page===19)weatherPlot3()
 
 if(page===21)answer3(0)
 if(page===8){const root=el('planet7');mountEarth().catch(e=>{if(root.isConnected)fail9(e)})}
 if(page===10)loadFrames()
 if(el('patches'))draw()
 else if(page===0)showImages(s.event_id)
 if(page===4)forecast()
 easy4()
 orbit6();shell8()
}
let models,scores
const cache=new Map()
async function read(url){
 const r=await fetch(url)
 if(!r.ok)throw new Error('Asset unavailable')
 return r
}
// Cache the in-flight request too, so switching layers shares one download.
function sceneData(id){
 if(cache.has(id))return cache.get(id)
 const task=(async()=>{
  if(typeof photos!=='undefined')return photos[id]
  for(let attempt=0;attempt<2;attempt++){
   const controller=new AbortController()
   const timer=setTimeout(()=>controller.abort(),9000)
   try{
    const response=await fetch('media/'+id+'.json',{signal:controller.signal})
    if(!response.ok)throw Object.assign(Error('Image request failed'),{status:response.status})
    return await response.json()
   }catch(err){
    if(attempt||[401,403,404].includes(err.status))throw err
   }finally{clearTimeout(timer)}
   await new Promise(resolve=>setTimeout(resolve,350))
  }
 })()
 if(cache.size>=5)cache.delete(cache.keys().next().value)
 cache.set(id,task)
 task.catch(()=>{if(cache.get(id)===task)cache.delete(id)})
 return task
}
function sceneError(message,err){
 message.style.animation='none'
 message.innerHTML=[401,403].includes(err.status)
  ?'<button onclick="location.reload()">Session expired · Sign in again</button>'
  :'<button onclick="render()">Images unavailable · Retry</button>'
}
async function showImages(id){
 const box=document.querySelector('.map')
 const message=document.createElement('label')
 message.style='bottom:15px;left:15px;top:auto'
 message.textContent='Loading scene…'
 box.append(message)
 try{
  const images=await sceneData(id)
  if(!box.isConnected)return
  await Promise.all([...box.querySelectorAll('img[data-layer]')].map(img=>{
   img.src=images[img.dataset.layer]
   return img.decode()
  }))
  message.remove()
 }catch(err){if(box.isConnected)sceneError(message,err)}
}
function custom(){
 const f=['Pre-fire NDVI','Post-fire NDVI','Pre-fire NBR','Post-fire NBR','Pre-fire NDMI','Post-fire NDMI']
 return '<small>Scenario analysis</small><h1>Forecast a new patch</h1><p>Starting values come from '+title(s)+', patch '+rows[0][0]+'. Adjust them to test your own paired indices. All calculations stay in this browser.</p><div class=grid><article><h2>Six spectral inputs</h2><p>Enter means from a common 320 m patch between −1 and 1.</p><form id=inputs oninput="forecast()" onsubmit="return false">'+f.map((x,i)=>'<label>'+x+'<input type=number min=-1 max=1 step=any required value="'+rows[0][i+1]+'"></label>').join('')+'</form><button onclick="render()">Restore patch</button><hr><h2>Batch prediction</h2><p>Upload a CSV locally with the following header. No data leaves this device.</p><code style="overflow-wrap:anywhere">pre_ndvi,post_ndvi,pre_nbr,post_nbr,pre_ndmi,post_ndmi</code><p><input type=file style="max-width:100%" accept=".csv" onchange="batch(this.files[0])"></p><div id=status></div></article><article><h2>Predicted NDVI</h2><div id=forecastTable></div><div class=note>Each method estimates annual greenness. Linear regression can extrapolate outside the NDVI range. Treat results for unfamiliar landscapes as exploratory.</div></article></div>'
}
function forecast(){
 const fields=[...el('inputs').querySelectorAll('input')]
 if(fields.some(i=>!i.validity.valid)){el('forecastTable').textContent='Each value must be a number between −1 and 1.';return}
 const r=[0,...fields.map(i=>i.valueAsNumber)]
 el('forecastTable').innerHTML=table(['Method','12 mo','24 mo','36 mo'],names.map((v,i)=>[v,...[0,1,2].map(h=>F(predict(r,h,i)))]))+'<p>OLS uses linear regression. RF2 uses the NDVI pair. RF6 uses all six values.</p>'+contributions(r)
}
async function boot(){
 let chunksDone38=0;step38(60,"Loading recovery models…")
 try{
 const chunks=await Promise.all(Array.from({length:8},async(_,i)=>{const chunk=await (await read('media/m'+i+'.bin')).arrayBuffer();step38(60+4*++chunksDone38);return chunk}))
 const data=new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'))
 ;[models,scores]=await new Response(data).json()
 if(!restore9())page=8
 render();ready38(true)
 }catch(e){ready38(false);el('app').innerHTML='Unable to load the model. Check your connection and use an up-to-date browser. <button onclick="location.reload()">Retry</button>';console.error(e)}
}
boot()

function environment(){
 let d=contextData[s.event_id],obs=d.obs,first=Date.parse(obs[0][0]),last=Date.parse(obs.at(-1)[0])
 let dots=obs.map(([date,v,q])=>`<circle cx="${25+410*(Date.parse(date)-first)/(last-first)}" cy="${115-v*90}" r="4" fill="#138d78"><title>${date} · NDVI ${v} · ${q}% clear</title></circle>`).join('')
 return `<h1>Site report · ${title(s)}</h1>${pin4(s.event_id,s.latitude,s.longitude)}<div class=row><p>Whole window · EPSG ${s.epsg} · ${s.start_anchor} – ${s.end_anchor}</p><div><button onclick="go(sites.indexOf(s))">Open analysis</button> <button onclick="print()">Save PDF</button></div></div>
 ${stats([['Median elevation',d.dem+' m','Copernicus DEM'],['Tree cover',d.tree+'%','WorldCover 2020'],['Rainfall',d.rain+' mm','30 days before end'],['Mean temperature',d.temp+' °C','Same 30 days']])}
 <div class=grid><article><h2>Additional greenness observations</h2><p>${obs.length} Sentinel-2 dates · window mean NDVI</p><svg viewBox="0 0 465 230">${[1,.5,0,-.5,-1].map(v=>`<path d="M25 ${115-v*90}H445" stroke="#cdd7d0"/><text font-size="10" y="${118-v*90}">${v}</text>`).join('')}${dots}<text x="25" y="226" font-size="11">${obs[0][0]}</text><text x="380" y="226" font-size="11">${obs.at(-1)[0]}</text></svg><p>Cloud-free coverage varies by date. These additional observations are separate from the paired-patch forecasts.</p>
 <details><summary>Dates and coverage</summary>${table(['Date','NDVI','Valid %'],obs)}</details></article>
 <article><h2>Initial spectral change</h2><p>Area by pre-fire minus post-fire NBR across paired valid pixels. Each pixel represents 0.04 hectares.</p>
 ${table(['dNBR','Hectares','Share'],d.area.map((v,i)=>[['≤ 0','0 to 0.30','Above 0.30'][i],F(v,2),F(100*v/d.area.reduce((a,b)=>a+b),1)+'%']))}
 <p>MODIS MCD64A1 marked ${d.modis}% of the known aligned cells as burned. Its native grid is approximately 500 m. Neither the coarse estimate nor the spectral bins establish a precise fire perimeter.</p><div class=note>Rainfall and temperature come from NASA POWER. Elevation and 2020 tree cover describe the landscape. They are excluded from the forecasting inputs. WorldCover 2020 may postdate the fire.</div></article></div>
 <article style="margin-top:14px"><h2>Forecast and observation</h2><p>${(names[model]||'Expanded')} · ${rows.length} selected patches · ${s.split} partition. Errors use paired targets only.</p>
 ${table(['Months','Observed NDVI','Forecast NDVI','MAE'],[0,1,2].map(h=>[(h+1)*12,F(mean(rows.map(r=>r[h+7]).filter(x=>x!=null))),F(mean(pr.map(x=>x[h]))),F(mean(rows.flatMap((r,i)=>r[h+7]==null?[]:[Math.abs(r[h+7]-pr[i][h])]))) ]))}
 <p>Vegetation greenness is a spectral indicator. It does not measure the return of original species or mature forest structure.</p></article>
 <details style="margin-top:18px"><summary>Locate the sampling point on OpenStreetMap · requires internet</summary><iframe loading=lazy title="Site location" width="100%" height=380 src="https://www.openstreetmap.org/export/embed.html?bbox=${s.longitude-.09},${s.latitude-.07},${s.longitude+.09},${s.latitude+.07}&layer=mapnik&marker=${s.latitude},${s.longitude}"></iframe></details>`
}
let fire=38
function severity(){
 if(!contextData[sites[fire]?.event_id]?.mtbs)fire=35
 let d=contextData[sites[fire].event_id].mtbs,labels=['Unburned / low','Low','Moderate','High']
 return `<small>Separate experiment · California</small><h1>Burn severity</h1><p>Train a random forest on four fires and test the fifth. Switch fires to view each held-out result.</p>
 ${tabs(sites.slice(35).map(x=>x.event_source),sites[fire].event_source,i=>'fire='+(35+i))}
 <div class=grid><article><h2>MTBS reference</h2><img style="width:100%;margin-top:10px;image-rendering:pixelated" src="${d.ref}" alt="MTBS reference classification"></article>
 <article><h2>Forest prediction · F1 ${F(d.f1)}</h2><img style="width:100%;margin-top:10px;image-rendering:pixelated" src="${d.pred}" alt="Predicted classification"></article></div>
 <div class=tabs>${[...labels,'Excluded'].map((x,i)=>`<span><b style="color:#${['41835f','d3c868','eb7b37','9a272a','1f2d2f'][i]}">■</b> ${x}</span>`).join(' ')}</div>
 <div class=grid><article><h2>Confusion matrix</h2><p>Rows show MTBS classes. Columns show predictions.</p>${table(['Reference',...labels],d.cm.map((r,i)=>[labels[i],...r]))}</article>
 <article><h2>Transfer across fires</h2>${table(['Held out','Accuracy','Macro F1'],sites.slice(35).map(x=>{let m=contextData[x.event_id].mtbs;return [x.event_source,F(m.accuracy*100,1)+'%',F(m.f1)]}))}<p>Six paired spectral values per pixel, up to 6,000 training pixels per fire, 60 trees and four classes. MTBS is a satellite-derived reference. Results describe agreement with these maps. Pixels from one fire are spatially correlated.</p><button onclick="go(fire)">Inspect this fire →</button></article></div>`
}
function guide(){
 return `<small>21CSP401L · Final review</small><h1>Can two images predict three years of greenness?</h1><p>Use these six steps for an eight-minute walkthrough. Each opens the corresponding experiment.</p><div class=grid>${[
 ['01 · Inspect a fire','Australia 027 shows a strong initial decline. Compare NDVI before the fire and at the first anniversary.',"go(26);mode='NDVI';right=2;render()"],
 ['02 · Check observations','Compare extra acquisition dates with the annual targets. Identify which pixels were actually visible.',"go(26);page=5;render()"],
 ['03 · Test a forecast','Change the post-fire NDVI for a patch. Compare the linear estimate and both forests.',"page=4;render()"],
 ['04 · Explain a failure','At the Glass fire inspect why carrying forward the post-fire value can beat RF6 at year one.',"model=4;go(39)"],
 ['05 · Compare error','Inspect the held-out groups. Linear regression leads MAE twice. RF6 narrowly leads in year three.',"page=2;part='test';render()"],
 ['06 · Separate severity from recovery','Compare Creek and Kincade. What happens when the classifier transfers to a new fire?', "page=6;render()"]
 ].map(([a,b,c])=>`<article><h2>${a}</h2><p>${b}</p><button onclick="${c};window.scrollTo(0,0)">Open →</button></article>`).join('')}</div>`
}
function contributions(r){
 const labels=['Pre NDVI','Post NDVI','Pre NBR','Post NBR','Pre NDMI','Post NDMI']
 return '<hr><h2>Why the linear forecast changes</h2><p>Each term is the fitted coefficient multiplied by your input. Add the intercept to get the prediction before rounding.</p>'+table(['OLS term','12 mo','24 mo','36 mo'],['Intercept',...labels].map((v,i)=>[v,...models.map(m=>F(m[0][i]*(i?r[i]:1),4))]))
}
async function batch(file){
 if(!file)return
 let status=el('status')
 try{
 if(file.size>2000000)throw Error('Maximum size is 2 MB.')
 let lines=(await file.text()).trim().split(/\r?\n/)
 if(lines.shift().trim()!=='pre_ndvi,post_ndvi,pre_nbr,post_nbr,pre_ndmi,post_ndmi'||!lines.length||lines.length>10000)throw Error('Use the exact header shown and 1–10,000 data rows.')
 let result=['row,months,Pre,Post,OLS,RF2,RF6']
 for(let [i,line] of lines.entries()){
 let v=line.split(',')
 if(v.length!==6||v.some(x=>!x.trim()||!Number.isFinite(+x)||Math.abs(+x)>1))throw Error('Invalid values on line '+(i+2))
 let r=[0,...v.map(Number)]
 for(let h=0;h<3;h++)result.push([i+1,12*(h+1),...names.map((_,j)=>predict(r,h,j))].join(','))
 if(i%100===0){status.textContent='Scoring row '+(i+1);await new Promise(resolve=>setTimeout(resolve,0))}
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([result.join('\n')],{type:'text/csv'}));a.download='forecasts.csv';a.textContent='Download '+lines.length+' forecasts';status.replaceChildren(a)
 }catch(e){status.textContent=e.message}
}

