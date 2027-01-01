 
let simple4=true,previous4=-1
const terms4={
 NDVI:['Normalized Difference Vegetation Index','Greenness','Compares near-infrared and red light. Higher values often mean more green vegetation. A return to green does not prove trees have grown back.'],
 NBR:['Normalized Burn Ratio','Burn signal','Compares near-infrared and shortwave infrared light. Compare the same location before and after the fire.'],
 dNBR:['Differenced Normalized Burn Ratio','Change in burn signal','The before value minus the after value. Larger positive changes often indicate stronger fire effects.'],
 NDMI:['Normalized Difference Moisture Index','Plant moisture','A satellite indicator of moisture in vegetation. It does not directly measure soil water.'],
 RGB:['Red, Green and Blue','Natural colour','A view similar to a colour photograph.'],
 EVI:['Enhanced Vegetation Index','Dense vegetation','Helps distinguish changes in thick green cover.'],
 SAVI:['Soil Adjusted Vegetation Index','Greenness over soil','Reduces the influence of visible soil.'],
 MSAVI:['Modified Soil Adjusted Vegetation Index','Sparse vegetation','Adjusts for areas with little vegetation.'],
 NDWI:['Normalized Difference Water Index','Surface water','Helps identify open water.'],
 BAI:['Burned Area Index','Charred ground','Highlights a spectral pattern associated with charcoal.'],
 MIRBI:['Mid-Infrared Burn Index','Burned ground','Highlights changes in two shortwave infrared bands.'],
 BSI:['Bare Soil Index','Exposed soil','Highlights ground with little vegetation.'],
 NBR2:['Normalized Burn Ratio 2','Surface change','Uses two shortwave infrared bands to reveal changes in surface conditions.'],
 GNDVI:['Green Normalized Difference Vegetation Index','Green cover','Uses green and near-infrared light to examine plants.'],
 RdNBR:['Relativized Differenced Normalized Burn Ratio','Relative burn change','Adjusts the change for the initial burn ratio.'],
 RBR:['Relativized Burn Ratio','Adjusted burn change','Scales the change using the pre-fire burn ratio.'],
 MAE:['Mean Absolute Error','Average error','Average size of a prediction error. Smaller is better.'],
 RMSE:['Root Mean Squared Error','Error with extra weight on large misses','Large prediction errors count more heavily. Smaller is better.'],
 OLS:['Ordinary Least Squares','Linear prediction','Fits a straight-line relationship between inputs and the outcome.'],
 RF6:['Random Forest with six inputs','Six-input forest','Combines decision trees using greenness, burn signal and plant moisture from two dates.'],
 RF2:['Random Forest with two inputs','Two-input forest','Combines decision trees using greenness before and after the fire.'],
 'CNN-GRU':['Convolutional Neural Network and Gated Recurrent Unit','Image and time model','Combines satellite images with six months of observations.'],
 GRU:['Gated Recurrent Unit','Time series model','Learns from measurements taken over time.'],
 'U-Net':['U-Net image segmentation network','Image classifier','Assigns an estimated damage class to each pixel.'],
 'F1':['F1 score','Classification score','Balances missed detections and false alarms. Higher is better.'],
 DEM:['Digital Elevation Model','Terrain height','A grid of estimated heights above sea level.'],
 MTBS:['Monitoring Trends in Burn Severity','US fire maps','Provides mapped fires and reference burn severity classes.'],
 FIRMS:['Fire Information for Resource Management System','Satellite heat detections','A heat detection does not confirm a wildfire.'],
 GeoTIFF:['Georeferenced Tagged Image File Format','Map image file','An image that includes its position on Earth. Use the six-band files described on the upload page.'],
 CSV:['Comma-Separated Values','Spreadsheet file','A table you can open in Excel.'],
 SHAP:['SHapley Additive exPlanations','Model explanation','Shows how a feature moved the model prediction. It does not establish cause.']
}
const clean4=x=>String(x).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
function place4(id){
 const [town,region,dist]=places4[id]
 return clean4(`${region} · ${dist} km from ${town}`)
}
function name4(x){
 const [town,region,dist]=places4[x.event_id]
 return clean4((x.event_source!=='FIRMS_cluster'?x.event_source+' Fire':dist<=40?'Near '+town:region+' ('+x.event_id.slice(-3)+')')+' · '+x.country)
}
function pin4(k,y,x){
 return `<span class="location4">${place4(k)}　<a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/?mlat=${+y}&mlon=${+x}#map=13/${+y}/${+x}">View point ↗</a></span>`
}
function dictionary4(){
 return `<small>Quick reference</small><h1>Words used in FireLens</h1><input type=search class=wide placeholder="Search for greenness, NDVI or another term" aria-label="Find a term" oninput="for(let d of document.querySelectorAll('#terms4 article'))d.hidden=!d.textContent.toLowerCase().includes(this.value.toLowerCase())"><div id=terms4>${Object.entries(terms4).map(([k,[n,t,b]])=>`<article><small>${t}</small><h2>${n} (${k})</h2><p>${b}</p></article>`).join('')}</div>`
}
function explain4(k){
 const [n,t,b]=terms4[k]
 return `<details class=explain4><summary>${t} · ${n} (${k})</summary><p>${b}</p></details>`
}
function summary4(){
 const v=i=>mean(s.rows.map(x=>x[i]).filter(x=>x!=null)),a=v(1),b=v(2),c=v(phase3+1+(phase3>1?4:0))
 const which=phase3===1?'Right after the fire':`At year ${phase3-1}`
 return `<div class="lead4"><div><small>Reading the images</small><p>Drag the white line to compare the same area on two dates. Pick a date below to change the right side.</p></div><div><small>What changed?</small><p>${c==null?'No usable readings for this date.':`${which}, average greenness was <b>${F(c,2)}</b>, ${Math.abs(c-a)<.005?'close to':c>a?'above':'below'} the pre-fire value of <b>${F(a,2)}</b>.`}</p></div></div>`
}
function easy4(){
 const app=el('app')
 document.body.classList.toggle('advanced4',!simple4)
 if(previous4!==page&&!matchMedia('(prefers-reduced-motion: reduce)').matches)app.animate([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'})
 previous4=page
 if(page===22)return
 if(page===14){
  const deck=app.querySelector('.deck3')
  if(simple4)deck.insertAdjacentHTML('beforebegin',summary4())
  app.querySelector('.track3').insertAdjacentHTML('afterend',explain4(view3==='RGB'?'NDVI':view3))
  if(simple4){
   let b=app.querySelector('.story3')
   b.querySelector('h2').textContent='How green was the land?'
   b.querySelector('small').textContent='Greenness'
   b.querySelector('.fig3').insertAdjacentHTML('afterend','<div class="full4">Normalized Difference Vegetation Index (NDVI)</div>')
   const more=document.createElement('details')
   more.className='explain4'
   more.innerHTML='<summary>How was recovery measured?</summary>'
   const block=app.querySelector('.grid')
   if(block){block.before(more);more.appendChild(block)}
   b.querySelector('p').textContent='The green line shows satellite readings. The dotted line shows the model’s estimate.'
  }
 }
 if(page===15)app.querySelector('.section3').insertAdjacentHTML('afterend',explain4(bands3[field3]))
 if(!simple4)return
 const hints=['','Search by town, region, country or site number.','Compare how far predictions were from actual readings. A smaller average error is better.','Check the sources and what the measurements can tell you.','Enter readings for one small area or select the example.','Use Print and choose Save as PDF to keep this report.','Compare the official fire map with model estimates. Choose one of five California fires.','Follow these steps to demonstrate the project.','Choose a marker or use the menus. Only locations with project data can be opened.','See how soil and weather changed the estimate.','Press play to see vegetation change over time. Dark areas have missing readings.','These areas had heat detections. The cause of each fire is unknown.','Choose two matching satellite files. Photos from a phone cannot supply these measurements.','Estimate emissions using your own assumptions. This is an example calculation.',null,'Choose a measurement, then click a square for its readings.','Select a year. Red squares are places worth checking first.','Explore verified fires and heat detections separately.', 'Check which models made smaller errors. The six-month models had more information.','Explore rainfall, soil and heat. The sliders show how the model responds to different inputs.','Rotate the landscape and switch layers to explore slopes and fire effects.','Choose a question to see an explanation based on the selected location.']
 if(page!==8&&hints[page])app.insertAdjacentHTML('afterbegin',`<p class=hint4>${hints[page]}</p>`)
 const short={NDVI:'Greenness',NBR:'Burn signal',dNBR:'Burn change',NDMI:'Plant moisture',RGB:'Natural colour',MAE:'Average error',RMSE:'Weighted error',RF6:'Six-input forest',RF2:'Two-input forest',OLS:'Linear model',DEM:'Elevation map'}
 let w=document.createTreeWalker(app,NodeFilter.SHOW_TEXT),n
 while(n=w.nextNode()){
  if(n.parentElement.closest('svg,script,style,.full4,.explain4,.lead4,#trend3,code,pre,.leaflet-container'))continue
  n.nodeValue=n.nodeValue.replace(/\b(NDVI|NBR|dNBR|NDMI|RGB|MAE|RMSE|RF6|RF2|OLS|DEM)\b/g,k=>short[k]).replace(/\bpatches\b/gi,'grid squares').replace(/\bpatch\b/gi,'grid square').replace(/partition/gi,'group').replace(/paired targets/gi,'matching readings').replace(/spectral indices/gi,'satellite measurements').replace(/Horizon/g,'Time ahead').replace(/linear forecast/gi,'model estimate').replace(/acquisition dates/gi,'image dates')
 }
}

