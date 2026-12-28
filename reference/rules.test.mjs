import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,tick} from './rules.mjs'
import d from './level.json' with {type:'json'}
function run(path={},limit=491){
  const s=start(d)
  for(let f=1;f<=limit;f++){
    const key=({L:'ArrowLeft',R:'ArrowRight',Z:'Z'})[path[f]]
    tick(s,key?[{key,down:true}]:[])
  }
  return s
}
test('W2 bound both sides and staggered launches',()=>{
  assert.equal(run({1:'L',2:'L',3:'L',4:'L'},4).lane,0)
  const s=run({1:'R',2:'R',3:'R',4:'R'},19)
  assert.equal(s.lane,6)
  assert.deepEqual(s.log.filter(e=>e.kind==='fire').map(e=>[e.lane,e.frame]),[[4,1],[3,19]])
})
test('W3 first blocked, second through and contrary oracle rejected',()=>{
  const s=run({},73)
  const t=s.threads[3]
  assert.deepEqual([t.shield,t.blocked,t.through],[false,1,1])
  assert.ok(!s.bullets.some(b=>b.id==='4-1'))
  assert.ok(s.bullets.some(b=>b.id==='4-2'&&b.y>d.shieldY))
  assert.throws(()=>assert.equal(t.blocked,2),assert.AssertionError)
})
test('W4 premature, recharge boundary and double cut',()=>{
  const s=run({1:'Z',75:'Z',76:'Z',94:'L',128:'Z',129:'Z'},129)
  assert.deepEqual(s.log.filter(e=>e.kind==='cut').map(e=>e.frame),[75,129])
  assert.equal(s.cut,2)
})
test('W4 stop before scheduled shot and preserve bullets in flight',()=>{
  const s=run({79:'Z'},284)
  assert.equal(s.threads[3].fired,2);assert.ok(s.threads[2].fired>6)
  assert.equal(s.hits,1);assert.equal(s.log.find(e=>e.kind==='hit').id,'4-2')
  assert.equal(s.over,'')
})
test('W5 third hit freezes, no old events on restart',()=>{
  const s=run()
  assert.deepEqual(s.log.filter(e=>e.kind==='hit').map(e=>e.frame),[119,171,189])
  assert.deepEqual([s.over,s.hits,s.f],['loss',3,189])
  assert.equal(s.bullets.find(b=>b.id==='7-6')?.y,146)
  assert.equal(s.bullets.find(b=>b.id==='4-5')?.y,402)
  const frozen=structuredClone(s)
  tick(s,[{key:'Z',down:true}]);assert.deepEqual(s,frozen)
  assert.deepEqual(start(d).log,[])
})
test('W5 seven cuts from default layout',()=>{
  const s=run({"75":"Z","94":"L","127":"R","132":"R","137":"Z","148":"L","181":"R","187":"R","192":"Z","195":"L","205":"L","273":"R","281":"R","292":"R","296":"Z","308":"L","316":"L","324":"L","352":"L","360":"Z","370":"R","405":"L","414":"L","425":"Z","435":"R","468":"L","480":"L","491":"Z"})
  assert.deepEqual([s.over,s.cut,s.hits,s.f],['win',7,2,491])
  assert.ok(s.threads.every(t=>!t.live))
})
