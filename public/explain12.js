function explain12(site){
 const row=evidence12.sites[site.event_id]
 if(!row)return
 const box=document.createElement('details')
 box.className='extra8'
 box.innerHTML='<summary>What shaped this forecast?</summary><label>Years after fire <select><option>1</option><option>2</option><option>3</option></select></label><div></div>'
 const sel=box.querySelector('select'),body=box.querySelector('div')
 function draw(){
  const h=sel.selectedIndex,[n,q,c,e,z,b]=evidence12.metrics[h],fmt=x=>x.toFixed(3)
  const bars=['Greenness before','Greenness after','Burn ratio before','Burn ratio after','Moisture before','Moisture after'].map((name,i)=>[name,row[1][i][h]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
  const chart=bars.map(([name,v])=>'<p>'+name+' <strong>'+(v>=0?'+':'')+fmt(v)+'</strong><span style="display:block;height:6px;border-radius:8px;background:'+(v>=0?'#29b997':'#e68c52')+';width:'+100*Math.abs(v)/(Math.abs(bars[0][1])||1)+'%"></span></p>').join('')
  body.innerHTML='<h3>Greenness estimate · '+fmt(row[0][h])+'</h3><p>We ran the forest once using this site’s average inputs. This can differ from averaging individual predictions. Starting at '+fmt(evidence12.base[h])+' for typical training inputs, each bar shows how one measurement changed the estimate. These are Shapley contributions, not causes.</p>'+chart+'<h3>How reliable was year '+(h+1)+' across test sites?</h3><p>Average absolute error across '+n+' patches was '+fmt(e)+' for the forest and '+fmt(b)+' when reusing pre-fire greenness. Lower is better.</p><p>Replacing post-fire inputs with training averages for a random selection of roughly 20% of patches changed error to '+fmt(z)+'. This simulates missing data.</p><p>We targeted 90% coverage using validation errors. On test patches, '+(100*c).toFixed(1)+'% of observations fell within ±'+fmt(q)+' of their forecast. Nearby patches are related, so this range may perform differently at new sites.</p><a href="data/reliability.csv" download>Download results CSV</a> · Model '+evidence12.model
 }
 sel.onchange=draw;draw();el('app').prepend(box)
}
