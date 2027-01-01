// Loaded on demand. Do not initialize Cesium ion or attach credentials to tile requests.
const Satellite=(()=>{
 const cdn='https://cdn.jsdelivr.net/npm/cesium@1.132.0/Build/Cesium/'
 const eox='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
 const usgs='https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}'
 let loading,perimeters
 function load(){
  if(loading)return loading
  window.CESIUM_BASE_URL=cdn
  function asset(src,hash,css=false){
   return new Promise((ok,fail)=>{
    const a=document.createElement(css?'link':'script')
    if(css){a.rel='stylesheet';a.href=src}else a.src=src
    if(hash){a.crossOrigin='anonymous';a.integrity='sha384-'+hash}
    a.onload=ok;a.onerror=()=>fail(Error('Could not load the 3D library. Check your connection and retry.'))
    document.head.append(a)
   })
  }
  loading=Promise.all([
   asset(cdn+'Widgets/widgets.css','ghEeMdcWWzRv/BPeUcX835vcKDGrxvROXisl/Btpv3GeekBUXTSPVcFJpI1Tcrgp',true),
   asset(cdn+'Cesium.js','MtxSMxgh0b7MGLXcS6y6IIGswlJjxnL5AVLwKXJOGuglBgO67kbbcChbAF630juz'),
  ]).catch(e=>{loading=null;throw e})
  return loading
 }
 function terrain(C,warn){
  // Decode Mapzen Terrarium heights in metres, including at deeper zooms via parent tiles.
  const cache=new Map(),n=65
  const tilingScheme=new C.WebMercatorTilingScheme()
  async function heights(x,y,z){
   if(z<5)return new Float32Array(n*n)
   const level=Math.min(13,z),factor=2**(z-level)
   const path=level+'/'+Math.floor(x/factor)+'/'+Math.floor(y/factor)
   if(!cache.has(path)){
    if(cache.size>=72)cache.delete(cache.keys().next().value)
    cache.set(path,fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+path+'.png')
     .then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>createImageBitmap(b)).then(bitmap=>{
      const c=document.createElement('canvas');c.width=c.height=256
      const g=c.getContext('2d');g.drawImage(bitmap,0,0);bitmap.close()
      const rgba=g.getImageData(0,0,256,256).data,out=new Float32Array(65536)
      for(let j=0;j<out.length;j++)out[j]=rgba[4*j]*256+rgba[4*j+1]+rgba[4*j+2]/256-32768
      return out
     }).catch(()=>{warn('Terrain unavailable in some tiles. Flat ground shown.');return null}))
   }
   const src=await cache.get(path),a=new Float32Array(n*n)
   if(src)for(let row=0;row<n;row++)for(let col=0;col<n;col++){
    const u=Math.round(255*((x%factor)+col/(n-1))/factor)
    const v=Math.round(255*((y%factor)+row/(n-1))/factor)
    a[row*n+col]=src[256*v+u]
   }
   return a
  }
  return new C.CustomHeightmapTerrainProvider({width:n,height:n,tilingScheme,callback:heights,credit:'Mapzen Terrain Tiles · AWS Open Data'})
 }
 async function woods(C){
  const [meta]=await Promise.all([fetch('https://tiles.openfreemap.org/planet').then(r=>r.json()),window.TreeTiles||new Promise((ok,fail)=>{
   const a=document.createElement('script');a.src='wood.js';a.onload=ok;a.onerror=fail;document.head.append(a)
  })])
  const url=meta.tiles[0]
  if(!url.startsWith('https://tiles.openfreemap.org/'))throw Error()
  const provider=new C.UrlTemplateImageryProvider({url,maximumLevel:13,credit:'OpenFreeMap · OpenMapTiles · © OpenStreetMap contributors'})
  const empty=document.createElement('canvas');empty.width=empty.height=256
  provider.requestImage=async(x,y,z)=>{
   if(z<8)return empty
   const r=await fetch(url.replace('{z}',z).replace('{x}',x).replace('{y}',y))
   if(r.status===204)return empty
   if(!r.ok)throw Error()
   return TreeTiles.forest(await r.arrayBuffer())
  }
  return provider
 }
 function area(pts){
  let sum=0
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length],dl=b.longitude-a.longitude
   sum+=Math.atan2(Math.sin(dl),Math.cos(dl))*(Math.sin(a.latitude)+Math.sin(b.latitude))
  }
  const sphere=4*Math.PI*6371008.8**2
  const value=Math.abs(sum)*6371008.8**2/2%sphere
  return Math.min(value,sphere-value)
 }
 async function start(ctx){
  const {root,points}=ctx
  if(root.stopSatellite)return
  const dialog=document.createElement('dialog');dialog.id='sat7';dialog.setAttribute('aria-label','Satellite explorer')
  dialog.innerHTML=`<div class="satTop"><button data-id="exit">← Atlas</button><strong>3D satellite</strong><select data-id="site" aria-label="Satellite location"><option value="">Explore freely</option></select><button data-id="world">Earth</button><button data-id="tilt">Tilt</button></div>
  <div class="satView"><div data-id="map"></div><div class="satZoom"><button data-id="plus" aria-label="Zoom in">+</button><button data-id="minus" aria-label="Zoom out">−</button></div>
  <div class="satRead" role="status" data-id="read">Loading CesiumJS…</div></div>
  <div class="satTools"><button data-id="land" aria-pressed="false">Terrain</button><button data-id="forest" aria-pressed="false">Woodland</button><button data-id="fire" aria-pressed="true">Fire boundary</button><button data-id="images" hidden>Before &amp; after</button><button data-id="grid" hidden>Damage grid</button><button data-id="line" aria-pressed="false">Distance</button><button data-id="area" aria-pressed="false">Area</button><button data-id="undo" hidden>Undo</button><button data-id="clear" hidden>Clear</button></div>
  <div class="satFoot"><span data-id="alt"></span> · <span data-id="source">EOxCloudless 2016 © EOX · modified Copernicus Sentinel data 2016</span> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · USGS aerial imagery (US) · MTBS fire boundaries · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Mapzen terrain</a> · <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> / OpenMapTiles / <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · Imagery dates vary. Historical context only.</div>`
  ;(document.fullscreenElement||document.body).append(dialog);dialog.showModal()
  const $=id=>dialog.querySelector('[data-id="'+id+'"]')
  let viewer,handler,closed=false,chosen=ctx.selected,changed=false,mode='',forest,ground,tilted=false,polys=[],marks=[],vertices=[],serial=0
  const mobile=matchMedia('(max-width:720px)').matches
  const say=text=>{if(!closed)$('read').textContent=text}
  const warn=msg=>{if(!closed&&!mode&&$('read').textContent!==msg)say(msg)}
  const motion=()=>ctx.paused||matchMedia('(prefers-reduced-motion: reduce)').matches?0:1.35
  function stop(){
   if(closed)return
   closed=true;serial++
   handler?.destroy()
   if(viewer&&!viewer.isDestroyed())viewer.destroy()
   dialog.remove();root.stopSatellite=null
  }
  root.stopSatellite=stop
  dialog.onclose=()=>{stop();if(root.isConnected&&changed)ctx.select(chosen)}
  $('exit').onclick=()=>dialog.close()
  for(const b of dialog.querySelectorAll('button:not([data-id=exit]),select'))b.disabled=true
  try{
   const probe=document.createElement('canvas').getContext('webgl2')
   probe?.getExtension('WEBGL_lose_context')?.loseContext()
   if(!probe)throw Error('WebGL 2 is unavailable. Return to Atlas for the standard globe.')
   await load();if(closed)return
   const C=window.Cesium
   const base=await C.SingleTileImageryProvider.fromUrl(earthAssets[0])
   if(closed)return
   viewer=new C.Viewer($('map'),{baseLayer:new C.ImageryLayer(base),baseLayerPicker:false,animation:false,timeline:false,geocoder:false,homeButton:false,fullscreenButton:false,sceneModePicker:false,selectionIndicator:false,infoBox:false,navigationHelpButton:false,skyBox:false,requestRenderMode:true,maximumRenderTimeChange:Infinity,shouldAnimate:false,scene3DOnly:true,msaaSamples:1})
   const {scene,camera,imageryLayers:layers,entities}=viewer
   scene.backgroundColor=C.Color.fromCssColorString('#050B14')
   scene.globe.maximumScreenSpaceError=mobile?3.5:2.5
   scene.globe.tileCacheSize=mobile?60:140
   scene.globe.preloadSiblings=false
   scene.globe.enableLighting=false
   scene.screenSpaceCameraController.minimumZoomDistance=40
   scene.screenSpaceCameraController.maximumZoomDistance=32000000
   viewer.resolutionScale=mobile?.8:1
   viewer.targetFrameRate=mobile?40:60
   viewer.shadows=false
   viewer.screenSpaceEventHandler.removeInputAction(C.ScreenSpaceEventType.LEFT_DOUBLE_CLICK)
   const overlay=(url,maximumLevel,rectangle,credit)=>{
    const provider=new C.UrlTemplateImageryProvider({url,maximumLevel,rectangle,credit})
    provider.errorEvent.addEventListener(e=>{if(e.timesRetried<1)e.retry=true;else warn('Some imagery is unavailable. Showing the best available layer.')})
    return layers.addImageryProvider(provider)
   }
   overlay(eox,14,undefined,'EOxCloudless 2016 by EOX IT Services GmbH · modified Copernicus Sentinel data 2016 · CC BY 4.0')
   const states=overlay(usgs,18,C.Rectangle.fromDegrees(-125,24,-66,50),'USGS The National Map')
   states.show=false
   ground=terrain(C,warn)
   const pos=(x,y,h=0)=>C.Cartesian3.fromDegrees(x,y,h)
   const degrees=C.Math.toDegrees
   function center(){
    const ray=camera.getPickRay(new C.Cartesian2(scene.canvas.clientWidth/2,scene.canvas.clientHeight/2))
    const hit=ray&&scene.globe.pick(ray,scene)
    return hit?C.Cartographic.fromCartesian(hit):camera.positionCartographic
   }
   function fly(x,y,h,seconds=motion()){
    camera.cancelFlight()
    const options={destination:pos(x,y,h),orientation:{heading:0,pitch:-Math.PI/2,roll:0}}
    if(seconds)camera.flyTo({...options,duration:seconds})
    else camera.setView(options)
    tilted=false;$('tilt').textContent='Tilt'
   }
   function zoom(k){
    const height=camera.positionCartographic.height
    camera.cancelFlight()
    if(k>1)camera.zoomIn(height*.42);else camera.zoomOut(height*.72)
    scene.requestRender()
   }
   $('plus').onclick=()=>zoom(2);$('minus').onclick=()=>zoom(.5)
   $('tilt').onclick=()=>{
    if(!tilted&&!pressed('land'))$('land').click()
    const c=center(),range=Math.min(500000,Math.max(1500,camera.positionCartographic.height))
    tilted=!tilted
    camera.lookAt(pos(degrees(c.longitude),degrees(c.latitude),c.height),new C.HeadingPitchRange(0,tilted?-.62:-Math.PI/2,range))
    camera.lookAtTransform(C.Matrix4.IDENTITY);$('tilt').textContent=tilted?'Top view':'Tilt';scene.requestRender()
   }
   let last=''
   const loading=document.createElement('span')
   loading.setAttribute('aria-live','polite')
   $('alt').after(loading)
   scene.globe.tileLoadProgressEvent.addEventListener(n=>{
    const status=n?' · Loading detail…':''
    if(loading.textContent!==status)loading.textContent=status
   })
   scene.postRender.addEventListener(()=>{
    const height=camera.positionCartographic.height
    const txt=height>1000?(height/1000).toLocaleString('en',{maximumFractionDigits:1})+' km':Math.round(height)+' m'
    if(last!==txt){$('alt').textContent='Camera altitude '+txt+(height>0&&height<=97500?' · '+Math.round(19500000/height).toLocaleString('en')+'× closer than Earth view (altitude)':'');last=txt}
    if(states.show!==(height<450000)){states.show=height<450000;scene.requestRender()}
   })
   for(const p of [...points].sort((a,b)=>a.name.localeCompare(b.name))){
    $('site').add(new Option(p.name+' · '+p.nation,p.id))
    entities.add({id:'site-'+p.id,position:pos(p.x,p.y),point:{pixelSize:10,color:C.Color.fromCssColorString(p.id<48?'#4FF0B7':'#FF7A3D'),outlineWidth:1.5,outlineColor:C.Color.BLACK,heightReference:C.HeightReference.CLAMP_TO_GROUND,disableDepthTestDistance:10000}})
   }
   const pressed=id=>$(id).getAttribute('aria-pressed')==='true'
   const set=(id,v)=>$(id).setAttribute('aria-pressed',String(v))
   function remove(list){for(const entity of list)entities.remove(entity);list.length=0}
   async function boundary(){
    const seq=++serial
    remove(polys)
    const p=chosen
    scene.requestRender()
    if(!p||!pressed('fire'))return
    if(!(p.id>=35&&p.id<40||p.id>=48&&p.nation==='USA')){
     warn(p.id<40?'No mapped perimeter. Open Damage grid to inspect elevated burn signals.':'No MTBS perimeter is available here.');return
    }
    try{
     perimeters??=fetch('perimeters.json').then(r=>r.json())
     const rings=(await perimeters)[p.id]
     if(closed||seq!==serial)return
     if(!rings){warn('No published perimeter for this record.');return}
     const hierarchy=r=>new C.PolygonHierarchy(C.Cartesian3.fromDegreesArray(r))
     for(const [outer,...holes] of rings){
      const h=hierarchy(outer);h.holes=holes.map(hierarchy)
      const entity=entities.add({polygon:{hierarchy:h,material:C.Color.ORANGE.withAlpha(.23),classificationType:C.ClassificationType.TERRAIN},polyline:{positions:h.positions,width:2,clampToGround:true,material:C.Color.ORANGE}})
      polys.push(entity)
     }
     warn('MTBS · Simplified historical burn boundary. Select the shaded area for details.')
     scene.requestRender()
    }catch{perimeters=null;warn('Boundary data unavailable.')}
   }
   function choose(p,move=true){
    clear();chosen=p;$('site').value=p?p.id:''
    $('images').hidden=!p||p.id>=48;$('grid').hidden=!p||p.id>=40
    $('fire').disabled=!p
    say(p?p.name+' · '+p.nation:'Choose a location or zoom with the wheel or two fingers.')
    if(p&&move)fly(p.x,p.y,p.id>=48?55000:11000)
    boundary()
   }
   $('site').onchange=()=>{changed=true;choose($('site').value===''?null:points[+$('site').value])}
   $('world').onclick=()=>{const c=center();changed=true;choose(null);fly(degrees(c.longitude),degrees(c.latitude),19500000)}
   $('images').onclick=()=>Field.open(chosen.id,0)
   $('grid').onclick=()=>Field.open(chosen.id,1)
   $('fire').onclick=()=>{set('fire',!pressed('fire'));say(pressed('fire')?'Loading perimeter…':'Fire boundary hidden');boundary()}
   $('land').onclick=()=>{set('land',!pressed('land'));viewer.terrainProvider=pressed('land')?ground:new C.EllipsoidTerrainProvider();scene.requestRender();say(pressed('land')?'Terrain enabled. Select Tilt for relief.':'Flat view')}
   $('forest').onclick=async()=>{
    $('forest').disabled=true
    try{
     if(!forest){
      say('Loading woodland boundaries…')
      const provider=await woods(C)
      if(closed)return
      provider.errorEvent.addEventListener(()=>warn('Some woodland tiles are unavailable.'))
      forest=layers.addImageryProvider(provider)
     }else forest.show=!forest.show
     set('forest',forest.show);say(forest.show?'Green outlines · OpenStreetMap woodland. Zoom in for local coverage.':'Woodland hidden');scene.requestRender()
    }catch{warn('Woodland unavailable. Check the connection and retry.')}
    finally{if(!closed)$('forest').disabled=false}
   }
   function clear(){
    mode='';vertices=[];remove(marks);set('line',false);set('area',false)
    $('undo').hidden=$('clear').hidden=true;scene.requestRender()
   }
   function measure(){
    remove(marks)
    const pts=vertices.map(v=>C.Cartesian3.fromRadians(v.longitude,v.latitude))
    const count=pts.length,isArea=mode==='area'
    $('undo').disabled=!count
    for(const position of pts)marks.push(entities.add({position,point:{pixelSize:8,color:C.Color.CYAN,disableDepthTestDistance:Infinity,heightReference:C.HeightReference.CLAMP_TO_GROUND}}))
    if(count>1){
     const line=isArea&&count>2?[...pts,pts[0]]:pts
     marks.push(entities.add({polyline:{positions:line,width:3,clampToGround:true,material:C.Color.CYAN}}))
    }
    if(count<(isArea?3:2))say('Tap '+((isArea?3:2)-count)+' more point(s) on the ground to measure '+(isArea?'area.':'distance.'))
    else if(isArea){
     marks.push(entities.add({polygon:{hierarchy:pts,material:C.Color.CYAN.withAlpha(.18)}}))
     const m=area(vertices)
     say('Approx. area · '+(m<10000?m.toFixed(0)+' m²':(m/10000).toFixed(2)+' ha · '+(m/1e6).toFixed(3)+' km²'))
    }else{
     let m=0
     for(let i=1;i<count;i++)m+=new C.EllipsoidGeodesic(vertices[i-1],vertices[i]).surfaceDistance
     say('Ground distance · '+(m<1000?m.toFixed(1)+' m':(m/1000).toFixed(2)+' km')+' · excludes elevation')
    }
    scene.requestRender()
   }
   for(const id of ['line','area'])$(id).onclick=()=>{
    const done=mode===id;clear()
    if(done){say('Measurement cleared.');return}
    mode=id;set(id,true);$('undo').hidden=$('clear').hidden=false;measure()
   }
   $('clear').onclick=()=>{clear();say('Measurement cleared.')}
   $('undo').onclick=()=>{vertices.pop();measure()}
   handler=new C.ScreenSpaceEventHandler(scene.canvas)
   handler.setInputAction(e=>{
    if(mode){
     const hit=scene.globe.pick(camera.getPickRay(e.position),scene)
     if(!hit){say('Select a point on the globe.');return}
     const v=C.Cartographic.fromCartesian(hit);v.height=0
     if(vertices.length&&C.Cartographic.equalsEpsilon(vertices.at(-1),v,1e-9))return
     vertices.push(v);measure();return
    }
    const item=scene.pick(e.position)?.id
    if(!item)return
    if(polys.includes(item)){
     if(chosen.id<40)Field.open(chosen.id,1)
     else{changed=true;dialog.close()}
    }else if(typeof item.id==='string'&&item.id.startsWith('site-')){
     changed=true;choose(points[Number(item.id.slice(5))])
    }
   },C.ScreenSpaceEventType.LEFT_CLICK)
   for(const b of dialog.querySelectorAll('button,select'))b.disabled=false
   fly(ctx.lon,ctx.lat,Math.max(1200000,18000000/ctx.zoom),0)
   choose(chosen)
   scene.renderError.addEventListener(()=>warn('3D rendering stopped. Return to Atlas to use the standard globe.'))
  }catch(e){console.warn('Satellite view',e);say('3D unavailable. Check WebGL 2 and internet access, or return to Atlas.')}
 }
 return {start}
})()
