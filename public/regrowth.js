// Sentinel-2 screening only. Keep each comparison on the same set of squares.
function exposed15(site){
 const bands=indices3[site.event_id][0],b=bands3.indexOf('BSI')
 return site.rows.filter(r=>{
  const i=r[0],a=bands[b][i],z=bands[b+12][i]
  return Number.isFinite(a)&&Number.isFinite(z)&&z>a&&r[1]-r[2]>=.1&&r[3]-r[4]>=.27
 })
}
function series15(rows){
 const full=rows.filter(r=>[7,8,9].every(j=>Number.isFinite(r[j])))
 if(!full.length)return null
 const avg=j=>full.reduce((a,r)=>a+r[j],0)/full.length
 const before=avg(1),after=avg(2)
 return {n:full.length,before,after,years:[7,8,9].map(j=>({green:avg(j),pct:100*(avg(j)-after)/(before-after)}))}
}
function summary15(rows){
 const d=series15(rows)
 if(!rows.length)return 'No squares met all three checks here. This does not rule out soil damage.'
 if(!d)return 'There are no squares with readings for all three years. Try another location.'
 const p=d.years[2].pct
 return 'By year 3, '+(p<0?'greenness was below the level just after the fire.':p>=100?'greenness reached or passed the earlier level.':p.toFixed(1)+'% of the drop in greenness had been regained.')+' Based on '+d.n+' of '+rows.length+' flagged squares with readings for all three years.'
}
function regrowth15(){
 const rows=exposed15(s),wet=soilData.sites[s.event_id]
 return '<article id="grow15"><small>'+title(s)+'</small><h2>Vegetation recovery on exposed ground</h2><p>Did green cover return where satellite images showed more exposed ground after the fire?</p><div class="growGrid15"><div><label>View <select id=area15 onchange="selected3=this.value.length===0?-1:+this.value;render()"><option value="">All flagged squares</option>'+rows.map(r=>'<option value="'+r[0]+'">Square '+r[0]+'</option>').join('')+'</select></label><div id=trend15 aria-live=polite></div></div><div><h3>Soil conditions nearby</h3><p>Surface wetness <b>'+F(wet.top30)+'</b><br>Wetness near roots <b>'+F(wet.root30)+'</b></p><p>NASA POWER estimates for the wider area over 30 days leading up to the fire end date. Higher values mean wetter soil.</p><button onclick="navigate(9)">View soil and rainfall</button></div></div><p>Satellite images show changes in plant cover. They cannot confirm soil damage or prove that the soil has recovered.</p><details><summary>How we chose these squares</summary><p>Each square is 320 by 320 metres. We look for a greenness drop of at least 0.10, a burn ratio drop of at least 0.27 and an increase in the Bare Soil Index. Ash, dry plants and seasonal changes can also affect these signals.</p><p>We compare the same squares each year. Recovery equals the gain since the fire divided by the original drop in average greenness. Below 0% means further loss. Above 100% means greener than before. Bars stop at 100%. The wider restoration map below also includes squares without a rise in exposed ground.</p></details></article>'
}
function show15(id){

 renderBrief16(id)
 const rows=exposed15(s).filter(r=>id===''||String(r[0])===id),d=series15(rows)
 el('trend15').innerHTML='<p><strong>'+summary15(rows)+'</strong></p>'+(d?'<p>Greenness before the fire '+F(d.before)+' · Just after '+F(d.after)+'</p>'+d.years.map((y,i)=>'<div class=year15><span>Year '+(i+1)+'</span><progress value="'+Math.max(0,Math.min(100,y.pct))+'" max="100" aria-label="Year '+(i+1)+' greenness regained"></progress><b>'+y.pct.toFixed(1)+'%</b></div>').join('')+'<p>Observed by Sentinel-2 · Share of lost greenness regained. Above 100% means greener than before the fire.</p><button onclick="export15()">Download readings (CSV)</button>':'')
}
function export15(){
 const id=el('area15').value,bands=indices3[s.event_id][0],b=bands3.indexOf('BSI')
 const lines=['site,square,bare_soil_index_before,bare_soil_index_after,burn_ratio_drop,greenness_before,greenness_after,year1,year2,year3,in_chart']
 for(const r of exposed15(s)){
  const i=r[0]
  if(id!==''&&String(i)!==id)continue
  lines.push([s.event_id,i,bands[b][i],bands[b+12][i],(r[3]-r[4]).toFixed(5),r[1],r[2],r[7],r[8],r[9],series15([r])?'yes':'no'].join(','))
 }
 saveText(lines.join('\n'),s.event_id+'-vegetation-recovery.csv')
}
