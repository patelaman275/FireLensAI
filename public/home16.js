function home16(){
 return `<section class="home16" aria-labelledby="intro16">
 <small>FireLens · Wildfire recovery</small>
 <h2 id="intro16">What grows back after a wildfire?</h2>
 <p class="intro16">FireLens compares satellite images from before and after a fire. See where plants disappeared, how much green cover returned and where a closer look could help.</p>
 <div class="route16" id="route16"></div>
 <div class="steps16">
 <article><small>01　/　Observe</small><h3>What changed?</h3><p>Compare the same ground on two dates. A drop in green cover and stronger signs of burning help us find places to check.</p></article>
 <article><small>02　/　Track</small><h3>Did plants return?</h3><p>Follow the first three years. The AI estimates greenness from the first two images. Later images show what actually happened.</p></article>
 <article><small>03　/　Prioritize</small><h3>Where should we look first?</h3><p>Check squares that still have little green cover. Compare nearby soil wetness and rainfall, then plan a field visit to check for bare ground or erosion.</p></article>
 </div>
 <details><summary>How do I read the map and recovery scores?</summary>
 <p><b>Map markers.</b> Green markers open study sites. Orange markers open fire records. A number groups nearby locations. Select it to zoom in. The optional red rings show recent reports, separate from the historical studies.</p>
 <p><b>Greenness.</b> Satellites measure how plants reflect light. A higher score usually means more green leaves. Grass can return long before a forest does.</p>
 <p><b>Exposed ground.</b> We look for places where greenness fell, signs of burning increased and more soil appeared visible. Each square covers 320 by 320 metres.</p>
 <p><b>Recovery.</b> If greenness fell from 0.6 to 0.2 and later reached 0.4, half of the loss was regained. A score above 100% means greener than before. A negative score means further loss.</p>
 <p><b>Soil wetness.</b> These estimates describe the surrounding area near the fire date. A field check is needed to confirm soil damage, erosion or tree survival.</p></details>
 <details><summary>What else can I do here?</summary><p>Use Overview to compare dates, Analyze to explore vegetation or upload satellite images, and Report to check prediction errors or save your findings. Ask FireLens about a study to see the readings behind its answers.</p>
 <div class=tabs><button onclick="navigate(12)">Upload images</button><button onclick="navigate(22)">Word guide</button><button onclick="navigate(18)">Check model results</button></div></details>
 </section>`
}
function route16(p){
 const box=el('route16')
 if(!box)return
 const core=p&&p.id<40
 const text=p?escape3(p.name):'Choose a location'
 box.innerHTML='<div><strong>'+text+'</strong><p>'+(core?'Explore the selected site’s three-year recovery.':p?'This location has a separate study record. Full recovery summaries cover 40 sites.':'Search by place or fire name to view available observations.')+'</p></div><button class=primary></button>'
 const b=box.querySelector('button')
 if(!p){b.textContent='Search the map';b.onclick=()=>el('lookup42').focus();return}
 b.textContent=core?'View vegetation recovery →':'Open this record →'
 b.onclick=()=>{
  if(p&&!core){choose5(p.id);return}
  s=sites[p.id];grid=selected3=-1;yr3=3;navigate(16)
 }
}
// Compute predictions for each eligible square first, then aggregate exactly
// the same cohort as the observations. Only the numbers come from the model.
function brief16(site,rows,label){
 const d=series15(rows)
 const head='<small>AI recovery analysis · '+escape3(site.event_id)+'</small><h2>'+title(site)+'</h2><p>'+escape3(label)+'</p>'
 if(!d)return head+'<p>'+summary15(rows)+' No three-year comparison is available for this selection.</p>'
 const matched=rows.filter(r=>[7,8,9].every(k=>Number.isFinite(r[k])))
 const results=d.years.map((v,h)=>{
  const forecasts=matched.map(r=>predict(r,h,4))
  const pred=mean(forecasts),diff=v.green-pred
  const err=mean(matched.map((r,i)=>Math.abs(r[7+h]-forecasts[i])))
  const change=v.green-(h?d.years[h-1].green:d.after)
  const direction=Math.abs(change)<.001?'held steady':(change>0?'rose':'fell')+' by '+F(Math.abs(change))
  return {err,html:`<article><small>Year ${h+1}</small><h3>${F(v.green)} observed</h3><p>Greenness ${direction} since ${h?'year '+h:'the first image after the fire'}.</p><p>AI estimate <b>${F(pred)}</b><br>${Math.abs(diff)<.001?'Close to the observed average.':'The estimate was '+F(Math.abs(diff))+(diff>0?' lower':' higher')+' than observed.'}</p></article>`}
 })
 const weak=matched.filter(r=>(r[9]-r[2])/(r[1]-r[2])<.6)
 const next=weak.length?weak.length+' of '+matched.length+' squares regained less than 60% of their lost greenness by year 3. Check '+weak.slice(0,3).map(r=>'square '+r[0]).join(', ')+' for persistent bare ground and erosion during a field visit.':'Every included square regained at least 60% of its lost greenness by year 3. Compare another image from the same season to see whether the gains last.'
 const positive=d.before>d.after
 const end=d.years[2].pct
 const trend=end>=100?'By year 3, green cover reached or exceeded its earlier level.':end<0?'By year 3, greenness had fallen further.':'By year 3, '+F(end,1)+'% of the initial loss had returned.'
 const wet=soilData.sites[site.event_id]
 return head+'<h3>What happened?</h3><p>Greenness '+(positive?'fell':d.before===d.after?'stayed level':'rose')+' from '+F(d.before)+' to '+F(d.after)+' immediately after the fire. We tracked '+d.n+' of '+rows.length+' squares with readings for all three years.</p><div class=steps16>'+results.map(r=>r.html).join('')+'</div><h3>What this means</h3><p>'+trend+' Nearby rainfall totalled '+F(wet.rain,1)+' mm in the 30 days leading up to the fire end date. That reading alone cannot explain later growth.</p><h3>What to check next</h3><p>'+next+'</p><details><summary>How reliable is this analysis?</summary><p>Average prediction error per square, in greenness units: '+results.map((r,h)=>'year '+(h+1)+' · '+F(r.err)).join(' / ')+'. Smaller is better. This site belongs to the '+({test:'test',validation:'validation',train:'training'}[site.split]||'study')+' group.</p><p>FireLens uses a trained Random Forest model for estimates and fixed wording to explain the results. Satellite observations come from Sentinel-2. The 60% check helps prioritize visits. It cannot diagnose soil damage or confirm forest recovery.</p></details>'
}
function renderBrief16(id){
 const box=el('brief16')
 if(!box)return
 const rows=exposed15(s).filter(r=>id===''||String(r[0])===id)
 box.innerHTML=brief16(s,rows,id===''?'All squares with signs of exposed ground':'Exposed ground · Square '+id)
}
