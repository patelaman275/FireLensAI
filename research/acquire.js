var sites=[["event_001", "EPSG:32629", 590180, 4410560, "2020-07-25", "2020-07-27"], ["event_002", "EPSG:32629", 625100, 4126860, "2021-08-16", "2021-08-17"], ["event_003", "EPSG:32629", 558320, 4506420, "2020-09-07", "2020-09-09"], ["event_004", "EPSG:32629", 620040, 4525940, "2020-08-06", "2020-08-07"], ["event_005", "EPSG:32629", 577980, 4597900, "2020-09-05", "2020-09-13"], ["event_006", "EPSG:32630", 341120, 4484580, "2021-08-14", "2021-08-18"], ["event_007", "EPSG:32630", 304700, 4042700, "2021-09-08", "2021-09-12"], ["event_008", "EPSG:32628", 435460, 3100480, "2019-08-17", "2019-08-20"], ["event_009", "EPSG:32629", 701260, 4177160, "2020-08-27", "2020-08-30"], ["event_010", "EPSG:32628", 347240, 3122800, "2021-05-20", "2021-05-22"], ["event_011", "EPSG:32631", 298080, 4573560, "2019-06-26", "2019-06-27"], ["event_012", "EPSG:32614", 691080, 5775640, "2021-06-28", "2021-08-09"], ["event_013", "EPSG:32611", 661480, 6197960, "2019-05-18", "2019-06-12"], ["event_014", "EPSG:32615", 375140, 5605580, "2021-06-23", "2021-08-09"], ["event_015", "EPSG:32610", 728940, 5577420, "2021-07-14", "2021-08-15"], ["event_016", "EPSG:32610", 618260, 5570420, "2021-06-29", "2021-08-15"], ["event_017", "EPSG:32615", 392080, 5689680, "2021-06-28", "2021-07-29"], ["event_018", "EPSG:32610", 594700, 5702960, "2021-07-09", "2021-08-21"], ["event_019", "EPSG:32611", 414600, 5495520, "2021-07-12", "2021-08-06"], ["event_020", "EPSG:32613", 646200, 5898820, "2021-09-14", "2021-10-11"], ["event_021", "EPSG:32614", 494900, 5776660, "2021-05-13", "2021-05-20"], ["event_022", "EPSG:32611", 442780, 6328460, "2019-05-12", "2019-06-02"], ["event_023", "EPSG:32610", 662500, 5666440, "2021-07-11", "2021-08-16"], ["event_024", "EPSG:32756", 261600, 6357300, "2019-10-27", "2020-01-14"], ["event_025", "EPSG:32756", 416120, 6557960, "2019-10-17", "2019-12-21"], ["event_026", "EPSG:32755", 615980, 5858480, "2019-11-22", "2020-01-05"], ["event_027", "EPSG:32755", 793240, 6223880, "2019-11-27", "2020-01-10"], ["event_028", "EPSG:32756", 478160, 6759520, "2019-11-02", "2020-01-09"], ["event_029", "EPSG:32756", 451060, 6692820, "2019-10-25", "2019-12-16"], ["event_030", "EPSG:32755", 790460, 6098280, "2019-11-26", "2020-01-10"], ["event_031", "EPSG:32755", 565400, 6003780, "2019-12-29", "2020-01-18"], ["event_032", "EPSG:32755", 676820, 6044860, "2020-01-23", "2020-02-06"], ["event_033", "EPSG:32755", 736520, 5986500, "2019-12-27", "2020-01-05"], ["event_034", "EPSG:32755", 596140, 6065960, "2019-12-28", "2020-01-14"], ["event_035", "EPSG:32755", 506760, 5900160, "2019-12-31", "2020-01-19"], ["event_036", "EPSG:32610", 619040, 4403160, "2018-11-08", "2018-11-25"], ["event_037", "EPSG:32610", 538060, 4495560, "2018-07-23", "2018-08-30"], ["event_038", "EPSG:32610", 519120, 4286840, "2019-10-23", "2019-11-06"], ["event_039", "EPSG:32611", 293180, 4118500, "2020-09-04", "2020-12-24"], ["event_040", "EPSG:32610", 541820, 4269160, "2020-09-27", "2020-10-20"]];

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
