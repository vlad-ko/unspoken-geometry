import test from 'node:test';
import assert from 'node:assert/strict';
import {replay} from '../public/position.mjs';
import {planHistory} from '../public/plan-history.mjs';
import {newComparison,reopen} from '../public/comparison.mjs';

const study = newComparison();
const compare = (since,at,reply='book',proof=true) =>
  planHistory(replay(at,reply,proof,study),since,study);

test('the date is at risk before it closes, even if staffing is disputed',()=>{
  const {changes,report} = compare(1,19);
  assert.deepEqual(changes.map(e=>[e.plan,e.at,e.from,e.to]),[
    [1,2,'open','risk'],[1,9,'risk','closed'],[0,19,'open','closed']
  ]);
  assert.deepEqual(changes[1].sources.map(r=>r.turn),[2,3,9]);
  assert.deepEqual(changes[2].sources.map(r=>r.turn),[17,19]);
  assert.deepEqual(compare(9,18).changes,[]);
  assert.deepEqual(compare(10,11).report.rows.map(r=>r.id),['t11']);
  const disputed = compare(1,19,'book',false);
  assert.deepEqual(disputed.report,report);
  assert.deepEqual(disputed.changes.slice(0,2),changes.slice(0,2));
  assert.equal(disputed.changes[2].to,'unknown');
  assert.deepEqual(compare(1,19,'hold').changes,[changes[2]]);
  assert.throws(()=>compare(0,5),/Unavailable/);
  assert.throws(()=>compare(6,5),SyntaxError);
});

test('saved endpoints are optional and cannot cross the playback boundary',()=>{
  const old = {at:9,reply:'book',proof:false,premise:'t1',plan:1};
  assert.deepEqual(reopen(study.encode(old)).cursor,old);
  const saved = {...old,since:8};
  assert.deepEqual(reopen(study.encode(saved)).cursor,saved);
  for(const since of [0,10,1.5,null,'8']) {
    const packet=JSON.parse(study.encode(old));
    packet.cursor.since=since;
    assert.throws(()=>reopen(JSON.stringify(packet)));
  }
});

test('all 760 intervals on reopened paths match independent turn-by-turn replay',()=>{
  let checked=0;
  for (const reply of ['book','hold']) for (const proof of [true,false]) {
    const restored = reopen(study.encode({reply,proof,at:19,since:2,plan:1,premise:'t2'})).study;
    const snapshots = Array.from({length:19},(_,i)=>replay(i+1,reply,proof));
    for(let at=1;at<=19;at++) {
      const view = replay(at,reply,proof,restored);
      for(let since=1;since<=at;since++) {
        const {report,start,changes} = planHistory(view,since,restored);
        assert.deepEqual(start,snapshots[since-1]);
        assert.ok(report.rows.every(r=>r.at>since && r.at<=at));
        assert.equal(report.request.path,at===1?'opening':reply);
        const expected=[];
        for(let i=since;i<at;i++) snapshots[i].options.forEach((option,plan)=>{
          const from = snapshots[i-1].options[plan].state;
          if(from!==option.state) expected.push([i+1,plan,from,option.state]);
        });
        assert.deepEqual(changes.map(c=>[c.at,c.plan,c.from,c.to]),expected);
        assert.ok(changes.every(c=>c.sources.every(r=>r.turn<=c.at)));
        checked++;
      }
    }
  }
  assert.equal(checked,760);
});
