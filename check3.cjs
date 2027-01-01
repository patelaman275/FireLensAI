const fs=require('fs'),vm=require('vm'),assert=require('assert')
const ctx=vm.createContext({assert,console})
for(const f of ['sites','weather','indices','registry','recovery','fusion','paired','ridge','cross'])vm.runInContext(fs.readFileSync('public/'+f+'.js','utf8'),ctx)
vm.runInContext(`
assert.equal(registry.filter(x=>x[8]).length,90)
assert.equal(registry.reduce((s,r)=>s+r[7],0),counts[0])
assert.equal(registry.reduce((s,r)=>s+r[6],0),counts[1])
assert.equal(new Set(registry.map(x=>x[0])).size,registry.length)
assert.equal(landsat3.length,30)
assert.equal(Object.keys(paired).length,5)
assert.equal(fusion.length,3)
for(let site of sites){
 const k=site.event_id
 assert.equal(indices3[k][0].length,27)
 assert(indices3[k][0].every(v=>v.length===256))
 assert(weather3[k][0].length>=48)
 assert(rec.sites[k].history.length)
 if(rec.sites[k].prob)assert(rec.sites[k].prob[1]>=rec.sites[k].prob[0])
}
console.log('Registry, satellite layers, climate series, annual observations, recovery probabilities and model counts passed.')
`,ctx)
