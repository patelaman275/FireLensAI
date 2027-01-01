// BM25 over the current record and shared definitions. Never mix locations.
function retrieve13(query,docs){
 const words=x=>x.toLowerCase().match(/[a-z]+/g)?.filter(w=>!('how why my this that and was were did can does is at of a site the in for to fire after before what year years months month show me here tell'.split(' ').includes(w)))||[]
 const tokens=docs.map(d=>words(d[0])),avg=tokens.reduce((n,t)=>n+t.length,0)/tokens.length
 const terms=[...new Set(words(query))]
 return docs.map((d,i)=>{
  const score=terms.reduce((s,w)=>{
   const f=tokens[i].filter(v=>v===w).length,df=tokens.filter(t=>t.includes(w)).length
   return s+Math.log(1+(docs.length-df+.5)/(df+.5))*f*2.2/(f+1.2*(.25+.75*tokens[i].length/avg))
  },0)
  return {score,text:d[1],source:d[2]}
 }).filter(d=>d.score>0).sort((a,b)=>b.score-a.score).slice(0,3)
}
function facts13(site,h){
 const avg=k=>mean(site.rows.map(r=>r[k])),a=avg(1),b=avg(2),e=soilData.sites[site.event_id]
 const m=metrics9(site,h,4),l=metrics9(site,h,2),year='Year '+(h+1),docs=[]
 const add=(keys,text,source)=>docs.push([keys,text,source])
 add('soil affected exposed bare ground plants regrowth revegetation',summary15(exposed15(site))+' The images cannot confirm soil damage.','Sentinel-2 · exposed ground · 3 years')
 add('damage loss lost changed burned burn impact change drop difference vegetation greener green', 'Greenness went from '+F(a)+' to '+F(b)+'. A lower score means less green cover.','Sentinel-2 · before and after')
 if(m.count){
 add('forecast predicted prediction predictions predict recover recovery growth regrowth came back recovered recovering return returned plants trees observed actual',year+' for the same '+m.count+' squares — the model expected '+F(m.paired)+' and satellites measured '+F(m.obs)+'. Green plants can return before trees do.','Satellite readings and saved forecasts')
 add('accuracy accurate error reliable reliability best better model compare confidence trust wrong',year+' average error was '+F(m.mae)+' for the forest model and '+F(l.mae)+' for the straight-line model. Smaller is better.','Matched readings · '+m.count+' squares')
 }else add('forecast recovery error observed accuracy',year+' has no matching satellite readings to check the forecast.','Observation log')
 if(e)add('weather rainfall rain climate soil temperature moisture wet dry drought', 'In the 30 days leading up to the fire end date, rainfall was '+F(e.rain,1)+' mm and average temperature was '+F(e.temp,1)+' °C. Soil wetness near roots was '+F(e.root30)+'. These give context and cannot prove what caused recovery.','Soil and weather records')
 add('cloud cloudy clouds quality clear usable valid pixels',site.paired_valid_pct+'% of the area had usable readings in both images.','Image quality checks')
 add('where coordinates location country latitude longitude',title(site)+' · '+site.latitude+'°, '+site.longitude+'°. The name refers to a nearby place.','Site register')
 add('why inputs factors explain features works uses calculated', 'The model uses greenness, burn signs and plant moisture before and after the fire. Open Report → Model results to see how each reading changed the estimate.','Model description')
 add('upload import tif geotiff images files','Choose Analyze → Upload images. Select a six-band satellite file from before the fire and one from afterwards.','Upload guide')
 for(const [k,[name,short,desc]] of Object.entries(terms4))add(k+' definition meaning '+k,name+' ('+k+'). '+desc,'Word guide')
 return docs
}
function ask11(){
 const site=s
 dialog8('Ask FireLens','<p id=place13></p><div class=tabs id=qa11></div><form id=ask13><input required maxlength=180 type=search id=q11 placeholder="How much green cover came back?" aria-label="Site question"><button class=primary>Ask</button></form><article id=answer11 aria-live=polite></article><small id=mode13></small>')
 el('place13').textContent=title(site)+' · Ask about years 1, 2 or 3. Year 3 is the default.'
 const q=el('q11'),out=el('answer11'),mode=el('mode13')
 let seq=0
 async function answer(v){
  const id=++seq
  const periods=[...v.matchAll(/\b(\d+)\s*(?:months?|years?)\b|\byear\s*(\d+)/gi)]
  const n=periods.length?Number(periods[0][1]||periods[0][2]):3
  const h=(/\d+\s*months?/i.test(v)?n/12:n)-1
  out.replaceChildren();mode.textContent='Local search · answers use saved records'
  if(![0,1,2].includes(h)||periods.length>1){out.textContent='Choose one year at a time, from 1 to 3.';return}
  const hits=retrieve13(v,facts13(site,h))
  if(!hits.length){out.textContent='I could not find that in these records. Try a question above.';return}
  function show(indices){
   out.replaceChildren()
   for(const i of indices){
    const p=document.createElement('p'),label=document.createElement('small')
    p.textContent=hits[i].text;label.textContent='Source · '+hits[i].source+' · '+site.event_id
    out.append(p,label)
   }
  }
  show(hits[1]?.score>=hits[0].score*.6?[0,1]:[0])
  if(!['localhost','127.0.0.1'].includes(location.hostname))return
  try{
   const r=await fetch('/api/answer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:v,passages:hits.map(d=>d.text)}),signal:AbortSignal.timeout(17000)})
   if(!r.ok||id!==seq)return
   const data=await r.json()
   if(id===seq&&data.indices?.length){show(data.indices);mode.textContent='Local language model · answers quoted from saved records'}
  }catch{}
 }
 for(const label of ['Damage','Year 3 recovery','Model error','Weather','What is NDVI?']){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{q.value=label;answer(label)};el('qa11').append(b)
 }
 el('ask13').onsubmit=e=>{e.preventDefault();answer(q.value)};answer('Damage')
}
function simplify13(){
 if([0,5,14].includes(page)&&!touring8)el('app').querySelector('.bar9')?.insertAdjacentHTML('afterend','<button class="go15" onclick="navigate(16)">Vegetation recovery on exposed ground →</button>')
 if(!simple4||touring8)return
 const app=el('app'),bar=app.querySelector('.bar9')
 if(bar&&[0,14,5].includes(page)){
  const more=document.createElement('details')
  more.innerHTML='<summary>More tools</summary><div class=tabs></div>'
  for(const b of [...bar.children].slice(1,-1))more.lastChild.append(b)
  bar.append(more)
 }
 if(page===21)app.querySelector('article')?.insertAdjacentHTML('afterbegin','<button class=primary onclick="ask11()">Ask your own question</button>')
 if(page===5||page===18){
  const extra=document.createElement('details')
  extra.className='extra8 deeper13';extra.innerHTML='<summary>See all charts and research details</summary>'
  for(const item of [...app.children].slice(page===5?6:5))extra.append(item)
  app.append(extra)
 }
 const simpleWords=[
  [/six-input forest/gi,'model using six readings'],[/linear regression/gi,'straight-line model'],[/random forest/gi,'tree-based model'],[/mean absolute error/gi,'average error'],[/held-out evaluation/gi,'Results on new sites'],[/held-out site/gi,'Test site'],[/geographic validation/gi,'Results by country'],[/forecast uncertainty/gi,'How sure is the forecast?'],[/spectral indices/gi,'satellite measurements'],[/reference labels/gi,'known results'],[/validation group/gi,'Sites used to check the model'],[/pre-fire/gi,'before the fire'],[/post-fire/gi,'after the fire'],[/shapley contributions/gi,'estimates of each reading’s effect on the model'],[/optical imagery/gi,'satellite images'],[/validation errors/gi,'errors on a separate set of sites']]
 const names={'Geographic validation · 5 countries':'How well did it work in each country?','What shaped this forecast?':'What changed the prediction?','Forecast uncertainty · sample squares':'How sure is the forecast?'}
 for(const summary of app.querySelectorAll('summary'))if(names[summary.textContent])summary.textContent=names[summary.textContent]
 const walk=document.createTreeWalker(app,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){
  const node=walk.currentNode
  if(node.parentElement.closest('script,style,textarea,code,svg,option,pre,a,button,.deeper13')||node.length>1600)continue
  let msg=node.data
  for(const [pattern,replacement] of simpleWords)msg=msg.replace(pattern,replacement)
  if(msg!==node.data)node.data=msg
 }
}
