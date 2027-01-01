"""Generate a Code Editor acquisition script from the study registry."""
from rasterio.warp import transform
import csv,json
sites=[]
for r in csv.DictReader(open('public/data/events.csv')):
 crs='EPSG:'+r['epsg']
 x,y=transform('EPSG:4326',crs,[float(r['longitude'])],[float(r['latitude'])])
 sites.append([r['event_id'],crs,round(x[0]/20)*20,round(y[0]/20)*20,r['start_anchor'],r['end_anchor']])
open('research/acquire.js','w').write('var sites='+json.dumps(sites)+';\n'+"""
// Select one site. Run exports manually after inspecting dates and valid pixels.
var site=sites[29], crs=site[1], x=site[2], y=site[3];
var area=ee.Geometry.Rectangle([x-2560,y-2560,x+2560,y+2560],crs,false);
Map.centerObject(area,12);
function collect(name,start,end){
 var scenes=ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED').filterBounds(area).filterDate(start,end);
 print(name,scenes.aggregate_array('system:index'));
 scenes.size().evaluate(function(count,error){
  if(error || !count){print('Skipped',name,error);return;}
  var result=scenes.map(function(image){
   var c=image.select('SCL');
   var keep=c.eq(4).or(c.eq(5)).or(c.eq(6));
   return image.select(['B2','B3','B4','B8','B11','B12'],['blue','green','red','nir','swir1','swir2']).updateMask(keep).multiply(0.0001);
  }).median().clip(area).toFloat();
  Map.addLayer(result,{bands:['red','green','blue'],min:0,max:0.3},name,false);
  Export.image.toDrive({image:result.unmask(-9999),description:site[0]+'_'+name,region:area,crs:crs,crsTransform:[20,0,x-2560,0,-20,y+2560],fileFormat:'GeoTIFF',formatOptions:{noData:-9999}});
 });
}
var first=ee.Date(site[4]),last=ee.Date(site[5]);
collect('before',first.advance(-45,'day'),first);
collect('after',last.advance(1,'day'),last.advance(31,'day'));
[6,12,24,36,48,60,72,84].forEach(function(month){
 var center=last.advance(month,'month');
 if(center.advance(23,'day').millis().getInfo()<=Date.now())collect('month_'+month,center.advance(-22,'day'),center.advance(23,'day'));
});
""")
