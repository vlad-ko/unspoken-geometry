import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plate,length} from '../public/plate.mjs';

test('the twelve turns match the archived scene at every cutoff',()=>{
  const script=readFileSync(new URL('../scenes/session.txt',import.meta.url),'utf8').trim().split(/\r?\n/);
  assert.equal(length,12);
  for(let at=1;at<=length;at++){
    const view=plate(at);
    assert.deepEqual(view.turns.map(t=>t.data.by+': '+t.data.text),script.slice(0,at));
    assert.equal(view.report.request.asOf,at);
    assert.ok(view.report.rows.every(row=>row.known<=at));
    for(const reading of view.readings){
      assert.equal(reading.state.status,'needs-review');
      for(const t of reading.evidence)assert.equal(t.text,view.turns[t.known-1].data.text);
    }
  }
  for(const at of [0,13,1.5])assert.throws(()=>plate(at),RangeError);
});

test('separate the original phrase from the first opportunity to compare',()=>{
  const early=plate(6);
  assert.deepEqual(early.readings,[]);
  assert.doesNotMatch(JSON.stringify(early),/Drive safely|eaten already/);
  const robin=plate(8);
  assert.deepEqual(robin.readings.map(r=>r.by),['Robin']);
  assert.equal(robin.togetherAt,null);
  assert.doesNotMatch(JSON.stringify(robin),/eaten already|no need to rush/);
  const both=plate(9);
  assert.equal(both.togetherAt,9);
  assert.deepEqual(both.shared,['t1']);
  assert.deepEqual(both.readings.map(r=>r.refs),[['t1','t5','t8'],['t1','t4','t9']]);
  assert.equal(both.report.rows.filter(r=>r.id==='t1').length,1);
  assert.deepEqual(plate(12).readings,both.readings);
  assert.deepEqual(plate(6),early);
});
