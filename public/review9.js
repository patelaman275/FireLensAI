// URL state uses stable record numbers. Reject invalid page/record combinations.
let selected9=null,restoring9=false,sequence9=null,step9=0,hidden9=true
const key9='firelens-review-9'
function state9(){
 const r=page===8?selected9:page===11?40+indiaIndex:page===17?48+entry3:page===6?fire:sites.indexOf(s)
 return '#view='+page+(r==null?'':'&record='+r)
}
function record9(){
 const hash=state9()
 if(!restoring9&&location.hash!==hash){
  try{history[location.hash?'pushState':'replaceState'](null,'',location.href.split('#')[0]+hash)}catch{}
 }
 try{localStorage.setItem(key9,hash)}catch{}
}
function restore9(){
 let hash=location.hash
 if(!hash)return false
 const m=/^#view=(\d+)(?:&record=(\d+))?$/.exec(hash)
 if(!m)return false
 const v=+m[1],i=m[2]==null?null:+m[2]
 if(!pages[v]||i==null&&v!==8||i!=null&&!records5[i]||v!==8&&(v===11?(i<40||i>=48):v===17?i<48:i>=40)||v===6&&i<35)return false
 page=v;grid=selected3=-1;tick=0;filterValue3=''
 if(v===8)earthTarget=i
 else if(v===11)indiaIndex=i-40
 else if(v===17)entry3=i-48
 else{s=sites[i];if(v===6)fire=i}
 return true
}
window.addEventListener('popstate',()=>{
 if(!models)return
 stop9();if(touring8)present8()
 restoring9=true
 try{if(!restore9())page=8;render();scrollTo(0,0)}finally{restoring9=false}
})
function fail9(err){
 console.error(err);stop9()
 el('app').innerHTML='<article role=alert><h2>Could not display this view</h2><p>Retry with the default image settings or return to Overview. Your source files are unchanged.</p><button onclick="grid=-1;mode=\'RGB\';model=4;cache.clear();render()">Retry</button> <button onclick="navigate(14)">Overview</button></article>'
}
async function share9(btn){
 try{await navigator.clipboard.writeText(location.href);btn.textContent='Copied'}catch{prompt('Copy this link',location.href)}
}
const labels9=['Greenness before','Greenness after','Burn ratio before','Burn ratio after','Moisture before','Moisture after','Root wetness (30 days)','Surface wetness','Root wetness (90 days)','Rainfall','Temperature','Elevation']
const avg9=a=>a.length?mean(a):null
function metrics9(site,h,m){
 let errors=[],values=[],actual=[],matched=[]
 for(const row of site.rows){
  const v=predict(row,h,m);values.push(v)
  const target=row[7+h]
  if(Number.isFinite(target)){actual.push(target);matched.push(v);errors.push(Math.abs(target-v))}
 }
 return {all:avg9(values),obs:avg9(actual),paired:avg9(matched),mae:avg9(errors),count:actual.length}
}
const widths9=new Map()
function width9(h,m){
 const k=h*10+m
 if(!widths9.has(k)){
  const a=sites.filter(v=>v.split==='validation').flatMap(v=>v.rows.filter(r=>Number.isFinite(r[h+7])).map(r=>Math.abs(predict(r,h,m)-r[h+7]))).sort((a,b)=>a-b)
  widths9.set(k,a[Math.ceil(.9*a.length)-1])
 }
 return widths9.get(k)
}
function distance9(){
 const rad=Math.PI/180
 const dist=sites.filter(x=>x!==s&&x.split==='train').map(x=>{
 const a=Math.sin((x.latitude-s.latitude)*rad/2)**2+Math.cos(x.latitude*rad)*Math.cos(s.latitude*rad)*Math.sin((x.longitude-s.longitude)*rad/2)**2
 return 12742*Math.asin(Math.sqrt(Math.min(1,a)))})
 return Math.round(Math.min(...dist))
}
function heat9(h,m,actual){
 const data=new Map(s.rows.map(r=>[r[0],r]))
 let svg='<svg viewBox="0 0 160 160" role="img" aria-label="Recovery by grid square">'
 for(let i=0;i<256;i++){
  const r=data.get(i),loss=r&&r[1]-r[2],value=r&&(actual?r[h+7]:predict(r,h,m))
  const ratio=loss>=.1&&r[3]-r[4]>=.27&&Number.isFinite(value)?(value-r[2])/loss:null
  const fill=ratio==null?'#a1acb6':ratio>=.9?'#08634b':ratio>=.6?'#76bb77':ratio>=.3?'#f7d96a':ratio>=0?'#ed893f':'#b73344'
  svg+='<rect x="'+10*(i%16)+'" y="'+10*Math.floor(i/16)+'" width="9.8" height="9.8" fill="'+fill+'"><title>Square '+i+' · '+(ratio==null?'No assessment':Math.round(100*ratio)+'% regained')+'</title></rect>'
 }
 return svg+'</svg>'
}
function explain9(h,m){
 const baseline=mean(s.rows.map(r=>predict(r,h,m)))
 let terms,caption
 if(m===2){
  const w=models[h][0]
  terms=w.slice(1).map((c,i)=>c*mean(s.rows.map(r=>r[i+1])))
  caption='Linear model · coefficients × mean inputs. Intercept '+F(w[0])
 }else{
  const ref=sites.filter(v=>v.split==='train').flatMap(v=>v.rows)
  terms=labels9.slice(0,6).map((_,i)=>{
   const val=mean(ref.map(r=>r[i+1]))
   return baseline-mean(s.rows.map(r=>{const copy=r.slice();copy[1+i]=val;return predict(copy,h,m)}))
  })
  caption='Six-input forest · change versus replacing one input at a time with its training mean. Effects do not add up.'
 }
 const top=terms.map((v,i)=>[labels9[i],v]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3)
 return '<h3>What influenced this forecast?</h3><p>'+caption+' These associations do not prove cause.</p>'+table(['Input','Change in greenness'],top.map(([n,v])=>[n,(v>0?'+':'')+F(v,4)]))+'<p>Soil and weather are excluded from both models here. See Soil & climate for the separate XGBoost TreeSHAP analysis.</p>'
}
function lab9(){
 hidden9=true
 el('app').innerHTML='<article id=trial9><small>'+s.event_id+' · '+s.split+' group</small><h1>'+title(s)+'</h1><p>'+(s.split==='test'?'This location was held out of training.':'This is a '+s.split+' site. Use a test site for evaluation.')+' Only the before and after inputs enter these forecasts.</p><div class=tabs><select id=method9 aria-label="Verification model"><option value=4>Six-input forest</option><option value=2>Linear regression</option></select><select id=year9 aria-label="Recovery year">'+[1,2,3].map(n=>'<option value="'+(n-1)+'">Year '+n+'</option>').join('')+'</select><button id=reveal9 class=primary>Reveal actual recovery</button><button onclick="stop9();render()">Close comparison</button></div><div id=results9></div></article>'
 el('year9').value='2';el('year9').onchange=update9
 el('method9').onchange=()=>{hidden9=true;update9()}
 el('reveal9').onclick=()=>{hidden9=!hidden9;update9()}
 update9();scrollTo(0,0)
}
function update9(){
 const m=+el('method9').value,h=+el('year9').value
 const vals=[0,1,2].map(j=>metrics9(s,j,m))
 const pre=mean(s.rows.map(r=>r[1])),post=mean(s.rows.map(r=>r[2]))
 const w=width9(h,m),r=s.rows[0],v=predict(r,h,m)
 el('reveal9').textContent=hidden9?'Reveal actual recovery':'Hide later readings'
 el('results9').innerHTML='<div class=grid><div><h2>Greenness forecast</h2><p>Orange dashed · forecast'+(hidden9?'':'　Green · observations')+'</p>'+graph([pre,post,...vals.map(x=>hidden9?null:x.obs)],vals.map(x=>x.all))+table(['Year','Forecast','Observed','Patch MAE','Pairs'],vals.map((x,i)=>[i+1,F(x.all),hidden9?'Hidden':F(x.obs),hidden9?'—':F(x.mae),hidden9?'—':x.count]))+'<p>Forecasts average all eligible squares. Observed means and mean absolute error use only squares with later readings.</p></div><div><h2>Year '+(h+1)+' · greenness regained</h2><div class=maps9><div>Predicted'+heat9(h,m,false)+'</div>'+(hidden9?'':'<div>Observed'+heat9(h,m,true)+'</div>')+'</div><p>Dark green ≥90% · light green 60–90% · yellow 30–60% · orange 0–30% · red below 0%. Grey indicates missing data or insufficient initial change.</p><p>Initial loss ≥0.10 and burn ratio decrease ≥0.27. Greenness does not establish forest restoration.</p></div></div><hr><h2>Reliability</h2><p>'+s.paired_valid_pct+'% valid paired pixels · '+s.rows.length+' eligible squares · '+distance9()+' km to nearest other training location. Distance alone does not establish ecological similarity.</p><p>Example square '+r[0]+' · '+F(v)+' with empirical range '+F(v-w)+' to '+F(v+w)+'. Half-width is the 90th percentile of absolute validation errors for this model and year. Coverage is not guaranteed.</p>'+explain9(h,m)+(hidden9?'':'<h3>Compare models on matched squares</h3>'+table(['Model','Year 1 MAE','Year 2 MAE','Year 3 MAE'],[2,4].map(k=>[k===2?'Linear':'Forest',...[0,1,2].map(j=>F(metrics9(s,j,k).mae))]))+'<div class=tabs><button onclick="print()">Print / Save PDF</button><button onclick="navigate(5)">Full site report</button></div>')
}
function scenario9(){
 const fields=[[9,'Rainfall (mm)'],[6,'Root-zone wetness'],[10,'Temperature (°C)'],[1,'Post-fire greenness · lower means greater damage']]
 const sitesTrain=sites.filter(v=>v.split==='train')
 const controls=fields.map(([i,label])=>{
  const a=sitesTrain.map(v=>i===1?mean(v.rows.map(r=>r[2])):soilData.sites[v.event_id][soilData.features[i]])
  const base=mean(s.rows.map(r=>fullVector(r)[i]))
  return '<label>'+label+' <output></output><input class=wide type=range step=any data-index="'+i+'" min="'+Math.min(...a)+'" max="'+Math.max(...a)+'" value="'+base+'"></label>'
 })
 return '<article><h2>Environmental sensitivity</h2><div id=sliders9 class=grid>'+controls.join('')+'</div><div class=tabs><select id=years9 aria-label="Forecast horizon">'+opts(['Year 1','Year 2','Year 3'],2)+'</select><button onclick="render()">Reset</button></div><div id=scenario3></div><p>Inputs are limited to training-site averages. Values outside this range start at the nearest limit. The baseline uses the recorded inputs. This is a sensitivity test of the expanded linear model. It cannot establish cause.</p></article>'
}
function simulate9(){
 const inputs=[...document.querySelectorAll('#sliders9 input')],h=+el('years9').value
 const raw=soilData.features.map((_,j)=>mean(s.rows.map(r=>fullVector(r)[j])))
 const alt=raw.slice()
 inputs.forEach(i=>{alt[+i.dataset.index]=+i.value;i.previousElementSibling.textContent=F(+i.value);i.oninput=simulate9})
 el('years9').onchange=simulate9
 const a=lin(soilData.coefs[h],raw),b=lin(soilData.coefs[h],alt)
 el('scenario3').innerHTML=table(['Recorded inputs','Scenario','Difference'],[[F(a),F(b),F(b-a)]])
}
function stop9(){clearInterval(sequence9);sequence9=null}
function run9(){
 stop9();clearInterval(auto8);auto8=null
 s=sites[29];model=4;grid=-1;phase3=1;view3='RGB';earthTarget=29;step9=0
 tourStep9();toggle9()
}
function toggle9(){
 if(sequence9)stop9()
 else sequence9=setInterval(()=>{if(!document.hidden&&!document.querySelector('dialog[open]'))tourStep9(1)},8500)
 if(el('pause9'))el('pause9').textContent=sequence9?'Pause':'Resume'
}
function tourStep9(d=0){
 step9=Math.max(0,Math.min(6,step9+d))
 s=sites[29];grid=-1;model=4;if(step9===0)earthTarget=29
 if(step9===6)stop9()
 page=[8,14,19,0,0,0,5][step9]
 render();scrollTo(0,0)
 const bar=el('tour8');el('pick5').hidden=true
 if(step9===1){
  const deck=el('app').querySelector('.scene3')
  const host=el('app')
  host.innerHTML='<article><small>Australia · Held-out site 030</small><h1>'+title(s)+'</h1><p>Mean greenness loss · '+F(mean(s.rows.map(r=>r[1]-r[2])))+'　Mean burn ratio decrease · '+F(mean(s.rows.map(r=>r[3]-r[4])))+'</p><div id=pair9></div></article>'
  deck.querySelector('.dock3')?.remove();el('pair9').append(deck)
 }
 if(step9===2){
  const e=soilData.sites[s.event_id]
  el('app').innerHTML='<article><h1>Conditions around the fire</h1>'+stats([['Rainfall',F(e.rain,1)+' mm','30 days before end'],['Root wetness',F(e.root30),'NASA POWER'],['Temperature',F(e.temp,1)+' °C','30-day mean'],['Elevation',e.dem+' m','Site elevation']])+'<p>This context is separate from the six spectral inputs used for the forest forecast.</p></article>'
 }
 if(step9>=3&&step9<=5){lab9();if(step9>=4){hidden9=false;update9()}if(step9===5)el('results9').querySelector('h3').scrollIntoView({block:'center'})}
 bar.innerHTML='<b>'+ (step9+1)+' / 7 · '+['Locate test site','Measure change','Check conditions','Forecast','Verify','Explain','Assessment'][step9]+'</b><button onclick="tourStep9(-1)">Previous</button>'+(step9<6?'<button id=pause9 onclick="toggle9()">'+(sequence9?'Pause':'Resume')+'</button><button onclick="tourStep9(1)">Next →</button>':'<button onclick="print()">Save PDF</button>')+'<button onclick="stop9();present8()">Exit</button>'
}
function tools9(){
 record9()
 extra9()
 if(touring8)el('tour8').insertAdjacentHTML('beforeend','<button onclick="run9()">Run demonstration</button>')
 if(page===8)return
 const box=document.createElement('div');box.className='tabs bar9'
 if([14,0,5].includes(page))box.innerHTML='<button class=primary onclick="lab9()">Verify recovery</button><button onclick="navigate(19)">Test climate scenarios</button>'
 if(page===14)box.insertAdjacentHTML('beforeend','<button onclick="document.querySelector(\'.scene3\').requestFullscreen().catch(()=>this.textContent=\'Full screen unavailable\')">Full screen</button>')
 if([14,0,5,11,17].includes(page))box.insertAdjacentHTML('beforeend','<button onclick="share9(this)">Copy site link</button>')
 if(box.childElementCount)el('app').prepend(box)
 if(page===0){
  const p=document.createElement('details');p.className='float9'
  p.innerHTML='<summary>Forecast summary</summary><p>'+title(s)+' · RF6 site mean</p>'+table(['Year','Greenness'],[0,1,2].map(j=>[j+1,F(metrics9(s,j,4).all)]))
  el('app').append(p)
 }
 if(page===5){
  el('app').insertAdjacentHTML('afterbegin','<article><small>Verification · '+s.split+' site</small><h2>'+title(s)+'</h2>'+table(['Year','Forest forecast','Observed','Patch MAE','Pairs'],[0,1,2].map(h=>{const v=metrics9(s,h,4);return [h+1,F(v.all),F(v.obs),F(v.mae),v.count]}))+'<p>'+s.paired_valid_pct+'% paired coverage · '+distance9()+' km from nearest other training site. Forecast means use all eligible squares. Errors use matched pairs.</p></article>')
 }
}
function extra9(){
 if(page===17){
  const id=registry[entry3][0],v=follow9.sites[id]
  if(v)el('app').insertAdjacentHTML('afterbegin','<article><small>Exploratory · NASA MOD13Q1</small><h2>'+v[0]+' usable composite dates</h2><p>'+v[1]+' to '+v[2]+' · Coarse greenness around the record centre. The event date may be a heat detection. Early readings can fall during a fire.</p>'+table(['Window','Mean of pixel medians'],[-1,0,1,2,3,4,5].filter(i=>v[3][i]!=null).map(i=>[i<0?'Before':i===0?'32–80 days':'Year '+i,F(v[3][i])]))+'</article>')
 }
 if([3,18].includes(page)){
  el('app').insertAdjacentHTML('afterbegin','<details class=extra8><summary>Original MODIS benchmark · before additional inventory observations</summary><p>'+follow9.observations+' quality-screened site dates across '+follow9.countries.join(', ')+'. Includes '+follow9.india+' Indian detection clusters. '+follow9.cells+' coarse cells across '+follow9.paired+' locations have before, early and third-year readings. This extension is separate from the Sentinel-2 forecasting benchmark.</p><p>Auxiliary year-three regression uses before and early MODIS greenness. '+follow9.aux[0]+' training, 7 validation and 15 test inventory IDs. Mean of per-site test errors · forest '+follow9.aux[3]+' versus carrying forward pre-fire greenness '+follow9.aux[4]+'. These IDs are not independently verified fire boundaries.</p><h3>Exploratory MTBS severity check</h3><p>Random forest · '+follow9.labels+' coarse cells · '+follow9.folds+' US reference windows · macro F1 '+F(follow9.f1,4)+'. One window held out per fold. Inputs include first-year greenness, so this is retrospective. Overlapping windows and neighbouring fires can limit independence. No field validation.</p>'+table(['Actual / predicted','1','2','3','4'],follow9.confusion.map((r,i)=>[i+1,...r]))+'<p>1 = little or no change · 2 = low · 3 = moderate · 4 = high. At least 60% of each MODIS cell must share an MTBS class.</p><div class=tabs>'+['inventory_observations','coarse_cells','coarse_validation','severity_cells','severity_predictions'].map(n=>'<a download href="data/'+n+'.csv">'+n.replaceAll('_',' ')+' ↓</a>').join('')+'</div></details>')
 }
 if(page===12){
  el('app').insertAdjacentHTML('beforeend','<details class=extra8><summary>Find and prepare a new satellite pair</summary><p>Choose a study site. Run the generated command in the extracted project folder with Python dependencies and GDAL installed. The browser can check catalogue availability. Downloads and inference run locally.</p><div class=grid id=collect9><select aria-label="Site">'+sites.map((v,i)=>'<option value="'+i+'" '+(s===v?'selected':'')+'>'+escape3(records5[i][3])+'</option>').join('')+'</select><select aria-label="Satellite"><option value=sentinel-2-l2a>Sentinel-2 · prediction</option><option value=landsat-c2-l2>Landsat · context only</option></select>'+['Start','End','Days before','Days after','Maximum cloud %'].map((v,i)=>'<label>'+v+' <input required type='+(i<2?'date':'number min='+(i===4?0:1)+' max='+(i===4?100:365)+' value='+(i===4?30:60))+'></label>').join('')+'</div><p id=cmd9></p><button id=check9>Check catalogue</button><p id=found9 role=status></p></details>')
  const [loc,src,start,end,before,after,cloud]=el('collect9').querySelectorAll('select,input')
  let seq=0
  function cmd(){
   seq++;el('found9').textContent=''
   const valid=[start,end,before,after,cloud].every(i=>i.checkValidity())&&start.value<=end.value
   el('check9').disabled=!valid
   el('cmd9').textContent=valid?'python science/acquire.py '+sites[loc.value].event_id+' capture-'+Date.now()+' --source '+src.value+' --start '+start.value+' --end '+end.value+' --before '+before.value+' --after '+after.value+' --cloud '+cloud.value:'Check date order and numeric limits.'
  }
  function dates(){start.value=sites[loc.value].start_anchor;end.value=sites[loc.value].end_anchor;cmd()}
  loc.onchange=dates;el('collect9').oninput=cmd;dates()
  el('check9').onclick=async()=>{
   const cur=++seq,v=sites[loc.value],msg=el('found9')
   msg.textContent='Checking Earth Search…'
   try{
    const date=(i,d)=>new Date(Date.parse(i.value)+d*86400000).toISOString().slice(0,10)
    const counts=await Promise.all([[date(start,-before.value),date(start,-1)],[date(end,1),date(end,+after.value)]].map(async([a,b])=>{
     const x=+v.longitude,y=+v.latitude
     const q=new URLSearchParams({collections:src.value,bbox:[x-.001,y-.001,x+.001,y+.001].join(','),datetime:a+'T00:00:00Z/'+b+'T23:59:59Z',limit:100})
     const r=await fetch('https://earth-search.aws.element84.com/v1/search?'+q,{signal:AbortSignal.timeout(25000)})
     if(!r.ok)throw Error()
     return (await r.json()).features.filter(f=>f.properties['eo:cloud_cover']<=+cloud.value).length
    }))
    if(cur===seq)msg.textContent=counts[0]+' before · '+counts[1]+' after. Up to 100 catalogue records checked per period. Local coverage still requires validation.'
   }catch{if(cur===seq)msg.textContent='Catalogue unavailable. Retry online or use the included sample images.'}
  }
 }
}
function assist9(){
 const box=el('pop8')
 box.insertAdjacentHTML('beforeend','<details><summary>हिन्दी सहायता</summary><p>मानचित्र पर हरे बिंदु से अध्ययन क्षेत्र चुनें। Open forecast दबाएँ। Verify recovery में पहले अनुमान देखें, फिर Reveal actual recovery दबाकर उपग्रह के आँकड़ों से तुलना करें। हरियाली लौटने का मतलब पूरे जंगल का लौटना नहीं है।</p></details>')
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return
 const b=document.createElement('button');b.textContent='Voice navigation · optional'
 b.onclick=()=>{
  b.textContent='Allow microphone to say Map, Overview, Analyze or Report. Browser speech service may process audio online. Click to start.'
  b.onclick=()=>{
   const rec=new Speech();rec.lang='en-US';b.textContent='Listening…'
   rec.onerror=()=>b.textContent='Voice unavailable · retry'
   rec.onresult=e=>{const word=e.results[0][0].transcript.toLowerCase().trim().replace(/[.?!]$/,'');const i=['overview','map','analyze','report'].indexOf(word);if(i>=0&&box.open){box.close();navigate([14,8,0,5][i])}else b.textContent='Try Map, Overview, Analyze or Report'}
   box.addEventListener('close',()=>rec.abort(),{once:true})
   try{rec.start()}catch{b.textContent='Speech unavailable'}
  }
 }
 box.append(b)
}
