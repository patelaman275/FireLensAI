// FireLens site workspace. Use complete, matched observations for retrospective comparisons.
const Lens=(()=>{
const names=['Green cover before','Green cover after','Burn ratio before','Burn ratio after','Plant moisture before','Plant moisture after']
const pct=x=>x==null?'Unavailable':Math.round(x*100)+'%',limit=x=>Math.max(0,Math.min(1,x))
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const forest='https://www.fs.usda.gov/eng/pubs/pdf/BAERCAT/lo_res/Chap_1.pdf',usgs='https://burnseverity.cr.usgs.gov/glossary'
const cache=new Map()
function explain(group,h){
 const trees=models[h][2],d=names.map(()=>0)
 let base=0
 for(const [left,right,col,cut,val] of trees){
  base+=val[0]/trees.length
  for(const row of group){
   let i=0
   while(left[i]>=0){
    const f=col[i],j=Math.fround(row[1+f])<=cut[i]?left[i]:right[i]
    d[f]+=(val[j]-val[i])/(trees.length*group.length)
    i=j
   }
  }
 }
 const ranked=d.map((v,i)=>({v,label:names[i]})).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v))
 return {base,ranked,total:d.reduce((a,b)=>a+b,base)}
}
function study(site){
 const id=site.event_id
 if(cache.has(id))return cache.get(id)
 const exposed=exposed15(site),terrain=indices3[id][1],wet=soilData.sites[id]
 const grade=r=>{
  const x=2*(r[0]%16),y=2*Math.floor(r[0]/16),z=terrain
  const [a,b,c,d]=[z[y][x],z[y][x+1],z[y+1][x],z[y+1][x+1]]
  return [a,b,c,d].every(Number.isFinite)?Math.hypot((b-a+d-c)/320,(c-a+d-b)/320):null
 }
 const flags=exposed.map(r=>({i:r[0],grade:grade(r),signal:r[3]-r[4]})).sort((a,b)=>(b.grade??-1)*b.signal-(a.grade??-1)*a.signal)
 const steep=flags.filter(a=>a.grade>=.2)
 const eligible=site.rows.filter(r=>r[1]-r[2]>=.1)
 const group=eligible.filter(r=>[7,8,9].every(j=>Number.isFinite(r[j])))
 const sample=group.length?group:site.rows
 const av=i=>mean(sample.map(r=>r[i]).filter(Number.isFinite))
 const years=[0,1,2].map(h=>{
  const v=av(h+7),gain=group.length?(v-av(2))/(av(1)-av(2)):null
  const breadth=group.length?group.filter(r=>(r[h+7]-r[2])/(r[1]-r[2])>=.8).length/group.length:null
  return {gain,breadth,v,score:gain==null?null:Math.round(100*(.5*limit(gain)+.5*breadth)),why:explain(sample,h)}
 })
 const data={site,wet,flags,steep,group,eligible,sample,years,pre:av(1),post:av(2)}
 cache.set(id,data);return data
}
function interpret(d,h){
 const y=d.years[h],top=y.why.ranked[0],gap=y.v==null?null:y.v-y.why.total
 const target=d.steep.length?'Check runoff first':y.score==null?'Fill the observation gaps':y.score<50?'Inspect slow regrowth':'Track natural regrowth'
 const soil=d.flags.length+' of '+d.site.rows.length+' squares showed more exposed ground. '+d.steep.length+' of these also had an estimated slope grade of at least 20%.'
 const read=y.score==null?'Too few comparable observations for a score.':pct(y.gain)+' of the average greenness drop returned. '+pct(y.breadth)+' of matched squares regained at least 80% of their drop.'
 const why=top.label+' '+(top.v>=0?'raised':'lowered')+' the forecast by '+F(Math.abs(top.v))+' from the model baseline, the largest net contribution.'
 const prediction='Year '+(h+1)+' greenness forecast '+F(y.why.total)+'. '+(gap==null?'No matching measurement.':'The observed average was '+F(y.v)+', '+F(Math.abs(gap))+(gap>=0?' above':' below')+' the forecast.')
 const steps=[
 d.flags.length?'Inspect '+d.flags.slice(0,3).map(a=>'square '+a.i).join(', ')+' for bare ground, ash and runoff channels. Confirm conditions on site.':'Check the site for missed patches of bare ground. Satellite screening cannot rule out erosion.',
 d.steep.length?'Ask a local soil specialist to assess drainage and whether ground cover protection is appropriate.':y.score==null?'Get a clear image from the same season before choosing an intervention.':y.breadth<.5?'Survey surviving roots and native seedlings. Review assisted regeneration with a local ecologist where growth remains sparse.':'Check whether returning plants include native species. Monitor natural regrowth before considering planting.',
 gap!=null&&gap<-.05?'Growth fell short of the forecast. Review rainfall, repeat burns and image quality before changing the plan.':'Compare the next same-season image with field photos. Recheck exposed slopes after heavy rainfall when access is safe.']
 return {soil,read,why,prediction,target,steps}
}
let dlg,d,h=2,tab,key
function get(k){try{const a=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(a)?a:[]}catch{return []}}
function put(k,a){try{localStorage.setItem(k,JSON.stringify(a));return true}catch{return false}}
function path(k){return saved5()+'.lens.'+k}
const button=(str,action,cls='')=>'<button type="button" class="'+cls+'" onclick="Lens.'+action+'">'+str+'</button>'
function mount(){
 for(const old of el('app').querySelectorAll('button[onclick*="ask11"]'))old.onclick=()=>open(2)
 if(![0,5,9,16,20,21].includes(page))return
 if(page===21){
  const old=el('app').querySelector('button[onclick*="ask11"]')
  if(old)old.remove()
 }
 const div=document.createElement('div');div.className='lensBar'
 div.innerHTML='<strong>Recovery tools</strong>'+button('Restoration plan','open(0)','mint')+button('Why this forecast?','open(1)')+button('Ask FireLens','open(2)')+button('My sites','open(3)')
 el('app').prepend(div)
 if(page===5){const pdf=document.querySelector('#visual38 .actions38 button');if(pdf){pdf.textContent='Graphical PDF ↓';pdf.onclick=()=>open(4)}}
}
function open(t,site=s){
 if(!models)return

 if(!dlg){
  dlg=document.createElement('dialog');dlg.id='lens';document.body.append(dlg)
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
 }
 if(!dlg.open){h=2;dlg.showModal()}
 d=study(site);tab=t;key=d.site.event_id
 if(t!==3)put(path('recent'),[key,...get(path('recent')).filter(k=>k!==key)].slice(0,8))
 paint()
}
function paint(){
 dlg.setAttribute('aria-label','FireLens recovery workspace');const y=d.years[h],a=interpret(d,h)
 dlg.innerHTML='<div class="lensBody"><div class="lensTop"><div><small>FIRELENS AI　 /　'+(tab===3?'MY WORKSPACE':key.toUpperCase())+'</small><h2>'+(tab===3?'My dashboard':esc(title(d.site)))+'</h2></div>'+button('Close ×','close()')+'</div><div class="lensNav">'+['Plan','Forecast','Ask','My sites','PDF report'].map((n,i)=>button(n,'switchTab('+i+')',i===tab?'mint':'')).join('')+'</div>'+
 (tab===3?dashboard():'<div class="lensTop controls"><select aria-label="Study site" onchange="Lens.site(+this.value)">'+opts(sites.map(x=>esc(title(x))+' · '+x.event_id.slice(-3)),sites.indexOf(d.site))+'</select><select aria-label="Recovery year" onchange="Lens.year(+this.value)">'+opts(['Year 1','Year 2','Year 3'],h)+'</select>'+button(get(saved5()).includes(key)?'★ Saved':'☆ Save site','star()')+'</div>'+
 [plan,forecast,ask,null,report][tab](y,a)+(tab===0&&typeof Field!=='undefined'?Field.report(sites.indexOf(d.site),h):''))+'<p id=lensStatus role=status></p></div>'
 dlg.scrollTop=0
 if(tab===4)photos()
}
const block=(head,content)=>'<div class="lensCard"><h3>'+head+'</h3>'+content+'</div>'
function ring(y){
 const val=y.score
 return '<div class="scoreBox"><svg viewBox="0 0 108 108" role="img" aria-label="Recovery score '+(val??'unavailable')+'"><circle cx="54" cy="54" r="46" fill="none" stroke="currentColor" opacity=".1" stroke-width="9"/><circle cx="54" cy="54" r="46" fill="none" stroke="var(--leaf)" stroke-width="9" pathLength="100" stroke-dasharray="'+(val??0)+' 100" transform="rotate(-90 54 54)" stroke-linecap="round"/><text x="54" y="63" text-anchor="middle" font-size="29" font-weight="700" fill="currentColor">'+(val??'–')+'</text></svg><div><small>EXPERIMENTAL · OUT OF 100</small><h3>FireLens Recovery Score</h3><p>'+d.group.length+' matched squares out of '+d.eligible.length+' with initial loss.</p></div></div>'
}
function formula(){
 return 'We use squares with a greenness drop of at least 0.10 and valid readings in all three years. Half the score is the fraction of the average loss regained, limited to 0–100%. Half is the share of squares regaining at least 80%. Weights and threshold are experimental. This measures greenness only. It has no independent ecological validation.'
}
function soil(a){
 const map=new Map(d.flags.map(f=>[f.i,f])),seen=new Set(d.site.rows.map(r=>r[0]))
 return '<div class="lensSoil"><svg viewBox="0 0 160 160" role="img" aria-label="Exposed ground screening grid, north up">'+Array.from({length:256},(_,i)=>{
 const f=map.get(i),label=f?f.grade==null?'Slope missing':'Grade '+pct(f.grade):seen.has(i)?'No flag':'No data'
 return '<rect x="'+i%16*10+'" y="'+Math.floor(i/16)*10+'" width="9" height="9" rx="1" fill="'+(f?f.grade>=.2?'#db6238':'#ecb64d':seen.has(i)?'#329b92':'#97a1b1')+'"><title>Square '+i+' · '+label+'</title></rect>'
 }).join('')+'</svg><div><p>'+a.soil+'</p><p>Orange · exposed and steep<br>Gold · other exposed squares<br>Teal · no flag　 Grey · missing</p></div></div><p>Surface wetness '+F(d.wet.top30,2)+' · Root-zone wetness '+F(d.wet.root30,2)+' · Rain '+F(d.wet.rain,1)+' mm</p><p>NASA POWER, wider area over 30 days ending at the fire date. These are background conditions. Field checks are needed to establish soil health and erosion.</p>'
}
function plan(y,a){
 const k=path(key+'.'+h),done=get(k)
 return '<div class="lensGrid">'+block('Year '+(h+1)+' · '+esc(d.site.obs[h+2][0]),ring(y)+(typeof Field==='undefined'?'':Field.classify(y.score))+'<p>'+a.read+'</p><details><summary>How the score works</summary><p>'+formula()+'</p></details>')+
 block(a.target,'<p>'+a.prediction+'</p>'+a.steps.map((v,i)=>'<label class="lensCheck"><input type=checkbox onchange="Lens.task('+i+',this.checked)" '+(done.includes(i)?'checked':'')+'>'+v+'</label>').join(''))+
 block('Soil & erosion screening',soil(a)+'<details><summary>How areas are flagged</summary><p>320 m squares with rising Bare Soil Index, a greenness drop ≥ 0.10 and a burn ratio drop ≥ 0.27. Grade uses differences across 160 m terrain cells. The 20% cutoff is a screening choice. Visit order uses grade × burn change.</p></details>')+
 block('What informed this plan?',curve()+'<p>'+a.why+'</p><p>Model forecast plus planning rules. Review with local specialists. No treatment has been prescribed.</p>'+button('See all influences','switchTab(1)')+' <a target="_blank" rel="noopener" href="'+forest+'">US Forest Service guide ↗</a>')+'</div>'
}
function curve(){
 const vals=[d.pre,d.post,...d.years.map(y=>y.v)],pred=d.years.map(y=>y.why.total)
 const x=i=>42+i*80,y=v=>96-78*v
 return '<svg class="trendLens" viewBox="0 0 405 206" role="img" aria-label="Greenness from before the fire to year three">'+[-1,-.5,0,.5,1].map(v=>'<path stroke="currentColor" opacity=".16" d="M35 '+y(v)+'H390"/><text x="0" y="'+(y(v)+4)+'">'+v+'</text>').join('')+
 [vals,pred].map((list,j)=>list.map((v,i)=>{if(v==null)return '';let n=i+2*j;return '<g fill="'+(j?'var(--sun)':'var(--leaf)')+'">'+(i&&list[i-1]!=null?'<path fill="none" stroke="'+(j?'var(--sun)':'var(--leaf)')+'" stroke-width="3" '+(j?'stroke-dasharray="5 4"':'')+' d="M'+x(n-1)+' '+y(list[i-1])+'L'+x(n)+' '+y(v)+'"/>':'')+'<circle cx="'+x(n)+'" cy="'+y(v)+'" r="4"><title>'+F(v)+'</title></circle></g>'}).join('')).join('')+['Before','After','Year 1','Year 2','Year 3'].map((t,i)=>'<text text-anchor="middle" x="'+x(i)+'" y="198">'+t+'</text>').join('')+'</svg><p>Solid · satellite greenness　 Dashed · AI estimate</p>'
}
function bars(y){
 const max=Math.max(.001,...y.why.ranked.map(r=>Math.abs(r.v)))
 return y.why.ranked.map(r=>'<div class="lensRow"><span>'+r.label+'</span><div><i style="width:'+Math.abs(r.v)*50/max+'%;'+(r.v<0?'right:50%;background:var(--sun)':'left:50%')+'"></i></div><b>'+(r.v>0?'+':'')+F(r.v)+'</b></div>').join('')
}
function forecast(y,a){
 return '<div class="lensGrid">'+block('Year '+(h+1)+' · Random Forest',curve()+'<p>'+a.prediction+'</p><p>'+d.sample.length+' squares · '+(d.group.length?'Matched loss group':'All usable input squares. Observations may cover fewer squares.')+' · '+d.site.split+' split</p>')+
 block('Why this prediction?',bars(y)+'<p>'+a.why+'</p><p>Start at '+F(y.why.base)+'. Add the signed changes to reach '+F(y.why.total)+'. Each split gets the change in average prediction from parent to child. We average across trees and squares. These changes explain the model, not the cause of recovery.</p><p>Only six satellite inputs enter this model. Soil and rain provide context separately.</p>')+'</div>'
}
function docs(y,a){
 const id=key+' · '+d.site.obs[h+2][0]
 return [
 ['recovery vegetation green greenness return growth score improve progress plants',a.read+' Recovery score '+(y.score??'unavailable')+'.',id+' · Sentinel-2', 'data/core.csv'],
 ['score calculation formula weight threshold methodology',formula(),'FireLens scoring method'],
 ['erosion soil slope steep exposed bare risk ground terrain damage',a.soil+' These observations cannot confirm actual soil loss.',key+' · elevation grid and Sentinel-2'],
 ['moisture weather climate rain rainfall dry wet water roots soil', 'Rainfall was '+F(d.wet.rain,1)+' mm. Surface wetness was '+F(d.wet.top30)+' and root-zone wetness '+F(d.wet.root30)+' for the surrounding area over 30 days ending at the fire date.',key+' · NASA POWER','data/soil.csv'],
 ['why model influence drivers factor explain prediction features predict influences causes',a.why+' This model uses pre-fire and post-fire greenness, burn ratio and plant moisture. It does not establish cause.',id+' · Random Forest decision paths'],
 ['forecast predicted accuracy error actual estimate compare model',a.prediction+' This is the '+d.site.split+' partition.',id+' · six-input Random Forest'],
 ['restore restoration actions next plan recommendation priority plant regrow help intervention recommendations should steps',a.target+'. '+a.steps.join(' '),id+' · planning rules and model'],
 ['erosion stabilization runoff cover treatment protect slope', 'Protective cover can reduce runoff and erosion. Site conditions and downstream risks should guide a specialist’s choice of treatment.', 'US Forest Service · BAER treatments',forest],
 ['fire burn severity field soil vegetation interpretation damage','Burn severity describes ecological change after fire. Spectral signals need local interpretation and field observations.','USGS · post-fire mapping glossary',usgs],
 ['location dates when where fire coordinates country images observations',title(d.site)+' at '+d.site.latitude+', '+d.site.longitude+'. Fire study window '+d.site.start_anchor+' to '+d.site.end_anchor+'. Image dates '+d.site.obs.map(x=>x[0]).join(', ')+'.',key+' · study record','data/core.csv'],
 ['lost loss before after change wildfire impact', 'Average greenness changed from '+F(d.pre)+' before to '+F(d.post)+' after the fire across '+d.sample.length+' squares.',key+' · Sentinel-2'],
 ['species biodiversity trees carbon emissions survival','Greenness alone cannot establish species composition, tree survival or carbon storage. Field records are needed.','Interpretation limits']
 ]
}
function retrieve(question,corpus){
 const tokens=t=>t.toLowerCase().match(/[a-z0-9]+/g)||[]
 const q=[...new Set(tokens(question))],sets=corpus.map(r=>new Set(tokens(r[0])))
 return corpus.map((r,i)=>({r,score:q.reduce((v,k)=>v+(sets[i].has(k)?Math.log(1+corpus.length/sets.filter(s=>s.has(k)).length):0),0)})).filter(v=>v.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(v=>v.r)
}
function ask(){
 return block('Ask about '+esc(title(d.site)),'<p>Local retrieval and template-generated answers from this site, the trained model and two reference summaries. Try “Compare with event_001” or “Why this forecast in year 2?”</p><form id=lensAsk><input required maxlength=250 aria-label="Question" placeholder="Why did the model predict this?"><button class=mint>Ask</button></form><div class=lensNav>'+['Why this forecast?','Erosion risk','Restoration plan','Recovery score'].map((t,i)=>button(t,'query('+i+')')).join('')+'</div><div id=lensAnswer aria-live=polite></div>')
}
async function query(i){
 const input=el('lensAsk').querySelector('input')
 if(i!=null)input.value=['Why this forecast?','Erosion risk','Restoration plan','Recovery score'][i]
 const q=input.value.trim(),out=el('lensAnswer')
 const periods=[...q.matchAll(/(?:year\s*([0-9]+)|([0-9]+)\s*(years?|months?))/gi)]
 if(periods.length){
  const [,year,value,unit]=periods[0],n=Number(year||value)/(/^month/i.test(unit)?12:1)
  if(periods.length>1||![1,2,3].includes(n)){out.textContent='Choose one year from 1 to 3, or 12, 24 or 36 months.';return}
  if(h!==n-1){h=n-1;paint();el('lensAsk').querySelector('input').value=q;return query()}
 }
 const a=interpret(d,h),corpus=docs(d.years[h],a)
 const expanded=q.replace(/what happened/gi,'impact loss').replace(/how much came back/gi,'recovery').replace(/regrow(th)?|recover(ed|ing)?|greener|came back/gi,'recovery growth').replace(/rains|drought/gi,'rainfall').replace(/washed away|runoff/gi,'erosion runoff')
 let hits=retrieve(expanded,corpus)
 if(/compare|versus|\bvs\b/i.test(q)){
  const matches=sites.filter(site=>site!==d.site&&[site.event_id,site.event_source==='FIRMS_cluster'?places4[site.event_id][0]:site.event_source].some(name=>name&&name.length>3&&q.toLowerCase().includes(name.toLowerCase())))
  if(matches.length===1){
   const other=study(matches[0]),one=d.years[h],two=other.years[h]
   const delta=one.score==null||two.score==null?'At least one site has insufficient comparable data.':esc(title(d.site))+' scored '+one.score+' and '+esc(title(other.site))+' scored '+two.score+'. The difference is '+Math.abs(one.score-two.score)+' points.'
   out.innerHTML='<h3>Year '+(h+1)+' · Recovery comparison</h3><p>'+delta+'</p>'+[d,other].map(z=>'<p>'+esc(title(z.site))+' · '+esc(interpret(z,h).read)+'</p><small>'+z.site.event_id+' · Sentinel-2 · '+z.group.length+' matched squares</small>').join('')
   return
  }
  if(matches.length>1){out.textContent='Several sites match. Use one event ID such as event_001.';return}
 }
 const extras=retrieve13(q,facts13(d.site,h).filter(r=>/Word guide|Image quality|Matched readings|Upload guide/.test(r[2]))).map(r=>['',r.text,r.source+' · all usable site squares'])
 if(/accuracy|mae|compare|definition|meaning|cloud|upload/i.test(q))hits=[...extras,...hits].slice(0,3)
 else if(!hits.length)hits=extras
 if(!hits.length){out.textContent='Insufficient evidence for this question. Try the suggested topics above.';return}
 const header='<h3>Year '+(h+1)+' · '+esc(title(d.site))+'</h3>'
 function show(list,mode){
  out.innerHTML=header+list.map(([,answer,src,url],j)=>'<p>'+esc(answer)+'</p><small>['+(j+1)+'] '+(url?'<a href="'+url+'" target="_blank" rel="noopener">'+esc(src)+' ↗</a>':esc(src))+'</small>').join('')+'<p>'+mode+'</p>'
 }
 show(hits,'Local evidence · '+key)
 if(!['localhost','127.0.0.1'].includes(location.hostname))return
 const seq=out.dataset.seq=String(Number(out.dataset.seq||0)+1)
 try{
  const resp=await fetch('/api/answer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,passages:hits.map(r=>r[1])}),signal:AbortSignal.timeout(16000)})
  if(!resp.ok)return
  const data=await resp.json(),quotes=data.indices.filter(i=>Number.isInteger(i)&&hits[i]).map(i=>hits[i])
  if(quotes.length&&seq===out.dataset.seq&&out.isConnected)show(quotes,'Local language model · exact source passages')
 }catch{}

}
function dashboard(){
 const list=ids=>ids.map(id=>{
 const i=sites.findIndex(x=>x.event_id===id)
 if(i<0)return ''
 const count=[0,1,2].reduce((n,j)=>n+get(path(id+'.'+j)).length,0)
 return button(esc(title(sites[i]))+' · '+id.slice(-3)+'<br><small>'+count+' / 9 checklist items · Open →</small>','visit('+i+')','siteLink')
 }).join('')||'<p>No sites yet. Open a plan and choose Save site.</p>'
 return '<p>'+esc(user5?.login||user5?.email||'Local profile')+' · Stored on this browser only</p><div class=lensGrid>'+block('Saved sites',list(get(saved5())))+block('Recently opened',list(get(path('recent')))+button('Clear recent list','clear()'))+'</div>'
}
function report(y,a){
 return '<div class=controls><p>Use Print → Save as PDF. Choose A4 portrait and turn off browser headers.</p>'+button('Print / Save PDF','print()','mint')+'</div><div id=lensPaper><div class=sheet><small>FIRELENS AI　 /　 FIELD BRIEF　　　 01 / 02</small><h2>'+esc(title(d.site))+'</h2><p>'+key+' · '+d.site.latitude+'°, '+d.site.longitude+'° · Year '+(h+1)+' · '+d.site.split+' partition</p><div id=lensPhotos></div><div class=lensGrid>'+block('Greenness over time',curve()+a.prediction)+block('Return of vegetation',ring(y)+'<p>'+a.read+'</p>'+d.years.map((v,i)=>'<div>Year '+(i+1)+'　 <meter min="0" max="100" value="'+(v.score??0)+'"></meter> '+(v.score??'–')+'</div>').join(''))+'</div><p>'+formula()+'</p><p>Modified Copernicus Sentinel-2 data · Greenness is the Normalized Difference Vegetation Index.</p></div><div class=sheet><small>FIRELENS AI　 /　 RESTORATION　　　 02 / 02</small><h2>'+a.target+'</h2><p>'+esc(title(d.site))+' · '+key+' · Year '+(h+1)+'</p><div class=lensGrid>'+block('Soil & runoff',soil(a))+block('Forecast influences',bars(y)+'<p>'+a.why+'</p><p>Average tree path changes · baseline '+F(y.why.base)+' · forecast '+F(y.why.total)+'. Model influence does not establish cause.</p>')+'</div>'+block('Field checklist','<ol>'+a.steps.map(v=>'<li>'+v+'</li>').join('')+'</ol>')+'<p>Experimental screening only. Orange squares have estimated grade ≥20% plus a rise in bare soil signal, greenness loss ≥0.10 and burn ratio loss ≥0.27. Confirm locally before treatment.</p><p>Sources · Sentinel-2, terrain grid, NASA POWER, FireLens Random Forest · <a href="'+forest+'">USFS field guide</a> · <a href="'+usgs+'">USGS terminology</a></p></div></div>'
}
async function photos(){
 const box=el('lensPhotos'),site=d.site,year=h
 box.textContent='Loading satellite images…'
 try{
 const imgs=await (await read('media/'+site.event_id+'.json')).json()
 box.innerHTML=[0,1,year+2].map((i,j)=>'<figure><img alt="'+['Before','After','Recovery'][j]+'" src="'+imgs[i+'RGB']+'"><figcaption>'+['Before','After','Year '+(year+1)][j]+' · '+site.obs[i][0]+'</figcaption></figure>').join('')
 await Promise.all([...box.querySelectorAll('img')].map(img=>img.decode()))
 box.dataset.ready='yes'
 }catch{box.textContent='Images unavailable. Reopen the report to retry.'}
}
function print(){
 if(!el('lensPhotos')?.dataset.ready){el('lensStatus').textContent='Wait for all three images or reopen the report.';return}
 const frame=document.createElement('iframe')
 frame.style='position:fixed;width:1px;height:1px;bottom:0;right:0;border:0'
 document.body.append(frame)
 const doc=frame.contentDocument
 doc.title='FireLensAI-'+key+'-Year-'+(h+1)
 doc.head.append(el('lensStyle').cloneNode(true))
 doc.body.id='lensPrint';doc.body.append(el('lensPaper').cloneNode(true))
 frame.contentWindow.onafterprint=()=>setTimeout(()=>frame.remove(),500)
 Promise.all([...doc.images].map(im=>im.decode())).then(()=>frame.contentWindow.print()).catch(()=>{frame.remove();el('lensStatus').textContent='Could not prepare images. Retry.'})
}
document.addEventListener('submit',e=>{if(e.target.id==='lensAsk'){e.preventDefault();query()}})
return {mount,open,query,print,study,interpret,retrieve,docs,close:()=>dlg.close(),switchTab:i=>open(i,d.site),site:i=>open(tab,sites[i]),year:i=>{h=i;paint()},visit:i=>open(0,sites[i]),clear(){put(path('recent'),[]);paint()},task(i,on){const k=path(key+'.'+h),a=get(k).filter(j=>j!==i);if(on)a.push(i);if(!put(k,a))el('lensStatus').textContent='Storage unavailable. Changes are temporary.'},star(){const a=get(saved5());if(put(saved5(),a.includes(key)?a.filter(k=>k!==key):[key,...a]))paint();else el('lensStatus').textContent='Storage unavailable.'}}
})()
