import test from 'node:test'
import assert from 'node:assert/strict'
import {summarize} from '../api/firms.js'
test('FIRMS filters, age buckets, ordering, coordinate validation and binning',()=>{
 const csv=['latitude,longitude,acq_date,acq_time,confidence,satellite','1,2,2026-12-30,1450,high,N20','1,2,2026-12-30,1510,nominal,N20','1,2,2026-12-29,1100,low,N20','1,2,2026-12-24,0050,high,N20','1,2,2026-12-23,1150,nominal,N20','1,2,2026-12-31,1430,low,N20','191,2,2026-12-30,1400,low,N20'].join('\n')
 const result=summarize(csv,Date.parse('2026-12-31T00:00Z'))
 assert.deepEqual(result.counts,[2,1,1])
 assert.equal(result.points.length,3)
 assert.equal(result.points[0][3],'nominal')
 assert.throws(()=>summarize('error',Date.now()))
})
