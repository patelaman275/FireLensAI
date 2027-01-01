import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {gunzipSync} from 'node:zlib'
const read=k=>fs.readFileSync('public/'+k+'.js','utf8')
test('All study sites, years, path sums, retrieval, saved work and report markup',()=>{
 const models=JSON.parse(gunzipSync(Buffer.concat(Array.from({length:8},(_,i)=>fs.readFileSync('public/media/m'+i+'.bin')))))[0]
 const store=new Map(),nodes={}
 const ctx=vm.createContext({models,assert,console,location:{hostname:"test"},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},document:{body:{append(){}},addEventListener(){},createElement(){return nodes.dlg={setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false}}},getElementById(id){return nodes[id]??={}}}})
 for(const x of ['sites','soil','indices','places','planner'])vm.runInContext(read(x),ctx)
 vm.runInContext(read('guide13').split('function ask11')[0]+read('review9').slice(read('review9').indexOf('const avg9'),read('review9').indexOf('const widths9'))+';const terms4={};',ctx)
 vm.runInContext(read('regrowth').split('function regrowth15')[0]+read('app').split('function go(')[0]+read('easy').split('const clean4')[1].split('function pin4')[0].replace(/^=/,'const clean4='),ctx)
 vm.runInContext(`
 let user5={login:'Tester'},saved5=()=>user5.login,read=async()=>{throw Error()}
 for(const site of sites){
 const data=Lens.study(site)
 for(let h=0;h<3;h++){
 const y=data.years[h]
 assert.ok(Math.abs(y.why.total-mean(data.sample.map(r=>predict(r,h,4))))<1e-10)
 assert.ok(y.score===null||y.score>=0&&y.score<=100)
 Lens.open(0,site);Lens.year(h)
 for(const t of [0,1,2,4]){
 Lens.switchTab(t)
 assert.doesNotMatch(document.getElementById('dlg').innerHTML,/NaN|undefined|Infinity/)
 }
 const docs=Lens.docs(y,Lens.interpret(data,h))
 assert.ok(Lens.retrieve('erosion',docs).length)
 assert.equal(Lens.retrieve('football',docs).length,0)
 }
 }
 Lens.switchTab(2)
 const input={value:'Why this forecast?'}
 document.getElementById('lensAsk').querySelector=()=>input
 Lens.query()
 assert.match(document.getElementById('lensAnswer').innerHTML,/Random Forest/)
 input.value='Compare with event_001'
 Lens.query()
 assert.match(document.getElementById('lensAnswer').innerHTML,/Recovery comparison/)
 Lens.star();Lens.task(0,true);Lens.switchTab(3)
 assert.match(document.getElementById('dlg').innerHTML,/1 \\/ 9/)
 user5.login='Other';Lens.switchTab(3)
 assert.doesNotMatch(document.getElementById('dlg').innerHTML,/1 \\/ 9/)
 console.log(sites.length+' sites checked')
 `,ctx)
})
