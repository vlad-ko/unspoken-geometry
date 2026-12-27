import test from 'node:test';
import assert from 'node:assert/strict';
import {newComparison,reopen,limit} from '../public/comparison.mjs';
import {replay,inspectBooking} from '../public/position.mjs';

const cursor = {at:19,reply:'hold',proof:false,plan:1,premise:'t2'};
test('one shared opening and two distinct saved replies',()=>{
  const study = newComparison();
  const packet = JSON.parse(study.encode(cursor));
  assert.deepEqual(packet.history.commits.map(c=>[c.path,c.parent]),[['book',null],['book',1],['hold',1]]);
  assert.equal(packet.history.commits.flatMap(c=>c.records).filter(r=>r.id==='t1').length,1);
  const {study:loaded} = reopen(JSON.stringify(packet));
  assert.deepEqual(loaded.snapshot(1,'book'),loaded.snapshot(1,'hold'));
  for (const [reply,expected] of [['book',1],['hold',2]]) {
    const view = replay(19,reply,true,loaded);
    assert.equal(view.remaining,expected);
    assert.equal(inspectBooking(view).comparison.revision,reply==='book'?'booking@2':'booking@3');
    assert.equal(inspectBooking(view).comparison.mode,reply==='book'?'record':'hypothetical');
    assert.throws(()=>inspectBooking(replay(18,reply,true,loaded)).read.impact('t19'),/Unavailable/);
  }
});

test('all 76 saved positions give the same plan states and evidence as the original script',()=>{
  const study = newComparison();
  for (const reply of ['book','hold']) for (const proof of [false,true]) for(let at=1;at<=19;at++){
    const state={reply,proof,at,plan:at%3,premise:'t'+at};
    const loaded=reopen(study.encode(state));
    assert.deepEqual(loaded.cursor,state);
    const old=replay(at,reply,proof),next=replay(at,reply,proof,loaded.study);
    assert.deepEqual(next,old);
    assert.deepEqual(inspectBooking(next).read.impact(state.premise).rows,
      inspectBooking(old).read.impact(state.premise).rows);
  }
});

test('reject edited source words, incompatible rules, invalid cursor or a foreign packet',()=>{
  const text=newComparison().encode(cursor);
  for (const edit of [
    p=>p.history.commits[1].records[0].data.text='Edited',
    p=>p.history.commits[2].parent=2,
    p=>p.history.commits[1].records[1].data.rule='unknown',
    p=>p.format='v0',p=>p.cursor.at=1,p=>p.cursor.plan=5,p=>p.cursor.proof='true'
  ]) {
    const packet=JSON.parse(text);
    edit(packet);
    assert.throws(()=>reopen(JSON.stringify(packet)));
  }
  assert.throws(()=>reopen(' '.repeat(limit+1)));
  assert.throws(()=>reopen('null'));
  assert.deepEqual(reopen(text).cursor,cursor);
});
