import test from 'node:test';
import assert from 'node:assert/strict';
import {worlds,study} from '../public/friday-case.mjs';

test('budget changes the first question',()=>{
  assert.equal(study([],1).plan.i,0);
  assert.equal(study([],1).plan.score,1);
  assert.equal(study([],2).plan.i,1);
  assert.equal(study([],2).plan.score,4);
});
for(const w of worlds)test(w.id,()=>{
  function check(log){
    const s=study(log,2);
    const expected=worlds.filter(p=>log.every(([i,v])=>p.values[i]===v));
    assert.deepEqual(s.active,expected);
    assert.equal(s.settled,expected.every(x=>x.answer===w.answer));
    if(s.left&&!s.settled)for(let i=0;i<3;i++){
      if(log.every(([j])=>i!==j))check([...log,[i,w.values[i]]]);
    }
    assert.deepEqual(study(log,2).active,expected);
  }
  check([]);
  const log=[];
  for(let j=0;j<2;j++){
    const {plan}=study(log,2);
    log.push([plan.i,w.values[plan.i]]);
  }
  assert.ok(study(log,2).settled);
});
