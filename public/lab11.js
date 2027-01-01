function link11(){
 const f=el('printLabel')
 let status=el('status11')
 if(!status){status=document.createElement('span');status.id='status11';document.querySelector('footer').prepend(status)}
 status.textContent='FireLens 4.6 · '+(location.protocol==='file:'?'Offline package':navigator.onLine?'Online':'Offline')+' · '
}
window.addEventListener('online',link11);window.addEventListener('offline',link11)
function extra11(){
 link11()
 if([14,0,5].includes(page))el('app').querySelector('.bar9')?.insertAdjacentHTML('beforeend','<button onclick="ask11()">Ask about this site</button>')
 if(page===12){
  for(const input of el('pair').querySelectorAll('input')){
   const label=input.parentElement
   label.classList.add('drop11')
   label.ondragover=e=>{e.preventDefault();label.classList.add('over11')}
   label.ondragleave=()=>label.classList.remove('over11')
   label.ondrop=e=>{e.preventDefault();label.classList.remove('over11');if(e.dataTransfer.files.length===1)input.files=e.dataTransfer.files;else el('diagnostic').textContent='Drop one GeoTIFF per field.'}
  }
  if(['localhost','127.0.0.1'].includes(location.hostname)){
   const before=el('calc')
   fetch('/api/health').then(r=>r.ok?r.json():null).then(x=>{
    if(x?.engine!=='local'||!before.isConnected)return
    const b=document.createElement('button');b.textContent='Align & export via local API';before.after(b)
    b.onclick=async()=>{
     const msg=el('diagnostic'),data=new FormData()
     if(!el('pair').reportValidity())return
     el('pair').querySelectorAll('input').forEach((v,i)=>data.append(i?'after':'before',v.files[0]))
     msg.textContent='Processing the pair on this computer…';b.disabled=true
     try{
      const r=await fetch('/api/rasters',{method:'POST',body:data,signal:AbortSignal.timeout(90000)})
      if(!r.ok){msg.textContent=(await r.json()).detail||'Check the pair and retry.';return}
      const a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download='FireLens-analysis.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
      msg.textContent='Export ready · three-band GeoTIFF, CSV and quality summary.'
     }catch{msg.textContent='Check the local server or use Compute forecasts for aligned images.'}finally{b.disabled=false}
    }
   }).catch(()=>{})
  }
 }
 if([18,3].includes(page)){
  explain12(s)
  el('app').insertAdjacentHTML('afterbegin','<details class=extra8><summary>Geographic validation · 5 countries</summary><h3>Milton · radar and optical pilot</h3><p>Sentinel-1 VV and VH radar measurements on 18 November 2019 and 29 January 2020 were matched to Sentinel-2 squares. Forest models evaluated year-three greenness on '+pilot11.n+' common squares, holding out one of '+pilot11.blocks+' spatial blocks at a time.</p>'+table(['Inputs','Mean absolute error'],Object.entries(pilot11.scores))+'<p>Optical alone had the lowest error. Adding radar did not improve it in this single-site pilot. Separate acquisition dates and neighbouring blocks limit interpretation. The production model remains unchanged.</p><a href="data/radar.csv" download>Download radar experiment</a><h3>Hold out one country at a time</h3><p>Each run fits fresh models using the other four countries. Scores average site-level absolute error, giving each site equal weight. Smaller is better. These exploratory runs reuse the study sites and do not replace the original benchmark.</p>'+table(['Country withheld','Year','Sites','Squares','Before','Linear','Forest','Forest + environment'],audit11.country)+'<a href="data/geography.csv" download>Export errors</a><h3>External data overlap check</h3><p>Hugging Face · <a href="https://huggingface.co/datasets/DarthReca/california_burned_areas" target="_blank" rel="noopener">California Burned Areas</a>. Screened '+audit11.rows+' metadata rows across '+audit11.scenes+' scene names. These are candidate spatial overlaps, not new validation examples. Dates and fire identities may differ.</p>'+table(['Existing site','Overlapping IDs','Before scenes','After scenes'],audit11.overlap)+'<p>Exclude these overlapping areas before an independent geographic evaluation.</p></details>')
 }
}
function nasa11(root,refresh){
 let obs=[]
 const wrap=document.createElement('details')
 wrap.className='extra8';wrap.innerHTML='<summary>Recent fire reports · NASA EONET</summary><p>Optional online layer. Red rings show reported point locations only. These can include prescribed fires. They cannot open a forecast or provide emergency guidance.</p><div class=tabs><select aria-label="Report age"><option value=7>7 days</option><option value=30>30 days</option><option value=365>365 days</option></select><button>Fetch reports</button><button>Clear layer</button></div><p role=status></p><div class=list11></div>'
 const below=document.querySelector(".home16")||root;below.after(wrap)
 const select=wrap.querySelector('select'),[load,clear]=wrap.querySelectorAll('button'),note=wrap.querySelector('[role=status]'),list=wrap.querySelector('.list11')
 function show(){
  const visible=obs.filter(p=>p.time>=Date.now()-86400000*Number(select.value)&&p.time<=Date.now())
  note.textContent=visible.length+' recent points among up to 100 open reports. Retrieved '+new Date().toLocaleString()+'. EONET does not supply a uniform confidence score.'
  list.replaceChildren()
  visible.forEach(p=>{
   const line=document.createElement('p');line.textContent=p.name+' · '+new Date(p.time).toISOString().slice(0,10)+' · '+p.src+' · nearest study '+p.near
   list.append(line)
  })
  refresh(visible)
 }
 select.onchange=()=>{if(obs.length)show()}
 clear.onclick=()=>{obs=[];refresh([]);note.textContent='Layer cleared.';list.replaceChildren()}
 load.onclick=async()=>{
  load.disabled=clear.disabled=true;note.textContent='Checking NASA EONET…'
  try{
   const urls=['https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&limit=100']
   if(location.protocol==='https:')urls.unshift('/api/events')
   let data
   for(const url of urls){
    try{
     const r=await fetch(url,{signal:AbortSignal.timeout(10000)})
     if(r.ok){const obj=await r.json();if(Array.isArray(obj.events)){data=obj;break}}
    }catch{}
   }
   if(!data)throw Error()
   obs=data.events.flatMap(e=>{
    const point=e.geometry.filter(g=>g.type==='Point').sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0]
    if(!point)return []
    const [x,y]=point.coordinates
    if(!Number.isFinite(x)||!Number.isFinite(y))return []
    const distance=v=>Math.acos(Math.min(1,Math.max(-1,Math.sin(y*Math.PI/180)*Math.sin(v.latitude*Math.PI/180)+Math.cos(y*Math.PI/180)*Math.cos(v.latitude*Math.PI/180)*Math.cos((v.longitude-x)*Math.PI/180))))*6371
    const v=sites.slice().sort((a,b)=>distance(a)-distance(b))[0]
    return [{x,y,name:e.title,time:Date.parse(point.date),src:e.sources?.[0]?.id||'EONET',near:v.event_id+' ('+Math.round(distance(v))+' km)'}]
   })
   if(root.isConnected)show()
  }catch{note.textContent='Could not refresh NASA reports. The historical study locations remain available.'}finally{load.disabled=clear.disabled=false}
 }
}
