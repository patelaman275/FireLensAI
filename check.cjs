const fs=require('fs'),vm=require('vm'),assert=require('assert'),zlib=require('zlib')
const load=f=>fs.readFileSync('public/'+f)
const ctx=vm.createContext({assert,console})
for(const f of ['sites.js','context.js','places.js','easy.js','app.js'])vm.runInContext(load(f).toString().replace('\nboot()\n','\n'),ctx)
ctx.payload=JSON.parse(zlib.gunzipSync(Buffer.concat(Array.from({length:8},(_,i)=>load('media/m'+i+'.bin')))))
ctx.pictures=Object.fromEntries(Array.from({length:40},(_,i)=>{let id='event_'+String(i+1).padStart(3,'0');return [id,JSON.parse(load('media/'+id+'.json'))]}))
vm.runInContext(`
;[models,scores]=payload
let count=0,pts=0
for(let site of sites){
 s=site;grid=-1
 assert(analysis().includes('Vegetation recovery'))
 assert(environment().includes('NDVI'))
 assert(custom().includes('Batch prediction'))
 assert(contributions(rows[0]).includes('Intercept'))
 assert.equal(Object.keys(pictures[s.event_id]).length,21)
 count+=rows.length
 pts+=contextData[s.event_id].obs.length
}
assert.equal(count,9178);assert.equal(pts,1140)
for(fire=35;fire<40;fire++){
 assert(severity().includes('Confusion matrix'))
 let t=contextData[sites[fire].event_id].mtbs
 let m=t.cm
 assert(Math.abs(m.reduce((a,r,i)=>a+r[i],0)/m.flat().reduce((a,b)=>a+b)-t.accuracy)<1e-10)
}
for(let f of [guide,lab,catalog,methods])assert(f().length>200)
let worst=0
for(const [split,h,name,n,mae,rmse,r2,siteMAE] of scores){
 let a=sites.filter(x=>x.split===split).map(x=>x.rows.filter(r=>r[h+6]!=null).map(r=>Math.abs(predict(r,h-1,names.indexOf(name))-r[h+6])))
 let e=a.flat();assert.equal(e.length,n)
 worst=Math.max(worst,Math.abs(mean(e)-mae),Math.abs(mean(a.map(mean))-siteMAE),Math.abs(Math.sqrt(mean(e.map(x=>x*x)))-rmse))
}
console.log('Passed all site, image count, severity accuracy and forecast metric checks. Maximum absolute discrepancy:',worst)
assert(worst<1e-10)
`,ctx)
