import test from 'node:test';
import assert from 'node:assert/strict';
import {newComparison,reopen} from '../public/comparison.mjs';
import {inspectBooking,replay} from '../public/position.mjs';
import {bookingTrail} from '../public/booking-trail.mjs';
import {parse,format} from '../public/vendor/synaplicity/language.mjs';

const study = newComparison();
function trail(at,reply='book',id='t2') {
  return bookingTrail(inspectBooking(replay(at,reply,true,study)),id);
}

test('the booking reaches the final choice through Monday, with independent staffing evidence',()=>{
  const {steps, report} = trail(19);
  assert.deepEqual(steps.map(s=>[s.turn,s.id,s.sources]),[
    [2,'booked',[2]],[9,'monday',[2,3,9]],[19,'sole',[2,3,9,17,19]]
  ]);
  assert.deepEqual(report.rows.map(r=>r.id),['t2','booked','monday','sole']);
  assert.deepEqual(trail(8).steps,steps.slice(0,1));
  assert.deepEqual(trail(18).steps,steps.slice(0,2));
  assert.throws(()=>trail(1),/Unavailable/);
  assert.deepEqual(trail(19,'book','t19').steps.map(s=>s.id),['friday','sole']);
});

test('neither a hold nor the demand releases the backup',()=>{
  assert.deepEqual(trail(19,'hold').steps,[]);
  for (const reply of ['book','hold']) assert.deepEqual(trail(19,reply,'t11').steps,[]);
});

test('a reopened comparison shows exactly the affected rows for every visible line',()=>{
  for (const reply of ['book','hold']) {
    const saved = study.encode({at:19,reply,plan:0,proof:false,premise:'t2'});
    const restored = reopen(saved).study;
    for (let at=1;at<=19;at++) {
      const session = inspectBooking(replay(at,reply,false,restored));
      for (const row of session.rows) {
        const premise = 't'+row.i;
        const {report,steps} = bookingTrail(session,premise);
        const all = session.read.impact(premise);
        assert.equal(report.revision,all.revision);
        assert.deepEqual(parse(format(report.request)),report.request);
        assert.deepEqual(report.rows,all.rows.filter(r=>r.change!=='unchanged')
          .map(({id,known,text,refs,change})=>({id,known,text,refs,change})));
        let prior = premise;
        for (const step of steps) {
          assert.ok(step.title && step.turn <= at);
          assert.ok(report.rows.find(r=>r.id===step.id).refs.includes(prior));
          assert.ok(step.sources.includes(row.i) && step.sources.every(i=>i<=step.turn));
          prior = step.id;
        }
      }
    }
  }
});
