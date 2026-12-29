import test from 'node:test';
import assert from 'node:assert/strict';
import {replay,inspectBooking,variations} from '../public/position.mjs';
import {newComparison,reopen} from '../public/comparison.mjs';
import {compareWords} from '../public/recognition.mjs';
import {planHistory} from '../public/plan-history.mjs';
import {bookingTrail} from '../public/booking-trail.mjs';

const study=newComparison();
const play=(variation,at=19,reply='book')=>replay(at,reply,true,study,variation);

test('a question or a staffing clue leaves the statement unconfirmed',()=>{
  for (const version of ['original','question']) {
    const view=play(version);
    const {closed,said,gap,status}=compareWords(view);
    assert.equal(closed,9);
    assert.equal(said,null);
    assert.equal(gap,null);
    assert.equal(status,version==='question'?'asked':'unstated');
    const {read}=inspectBooking(view);
    const claim=read.review('stated').rows.find(r=>r.id==='stated');
    assert.deepEqual(claim.context,version==='question'?['t16']:[]);
    assert.deepEqual(claim.refs,[]);
  }
  assert.deepEqual(compareWords(play('late',8)).queries,[]);
});

test('the calendar and a statement can disagree without rewriting either proof',()=>{
  for(const [version,turn] of [['early',10],['late',16]]) {
    const view=play(version);
    const {status,closed,said,gap,queries}=compareWords(view);
    assert.deepEqual([status,closed,said,gap],['agrees',9,turn,turn-9]);
    assert.deepEqual(queries[0].rows.map(r=>r.id),['t2','booked','t3','t9','monday']);
    assert.deepEqual(queries[1].rows.map(r=>r.id),['stated','t'+turn]);
    const hold=compareWords(play(version,19,'hold'));
    assert.deepEqual([hold.status,hold.closed,hold.said,hold.gap],['conflict',null,turn,null]);
    assert.equal(hold.queries[1].request.path,'hold-'+version);
    const session=inspectBooking(view);
    const changes=id=>session.read.changes(id).rows.map(r=>r.id);
    assert.deepEqual(changes('t'+turn),['stated','t'+turn]);
    assert.deepEqual(changes('t9'),['t9','monday','sole']);
    assert.deepEqual(bookingTrail(session,'t'+turn).steps[0].sources,[turn]);
  }
});

test('all 304 projections preserve plan states and expose only the selected prefix',()=>{
  for (const reply of ['book','hold']) for(const proof of [true,false])
    for (let at=1;at<=19;at++) {
      const base=replay(at,reply,proof,study);
      for (const [version,turn] of Object.entries(variations)) {
        const view=replay(at,reply,proof,study,version);
        assert.deepEqual(view.options,base.options);
        assert.deepEqual(planHistory(view,1,study).changes,planHistory(base,1,study).changes);
        const session=inspectBooking(view);
        if(!turn||at<turn) {
          assert.deepEqual(view,base);
          assert.deepEqual(session.read.select(),inspectBooking(base).read.select());
          assert.deepEqual(compareWords(view),compareWords(base));
        } else {
          assert.equal(session.read.select().mode,'hypothetical');
          assert.equal(view.rows[turn-1].who,'Buyer');
          assert.ok(view.rows[turn-1].text.endsWith(base.rows[turn-1].text));
          assert.equal(session.read.review('t'+turn).rows[0].text,view.rows[turn-1].text);
          assert.equal(view.rows.filter(r=>r.variation).length,1);
        }
      }
    }
});

test('the optional saved variation round-trips without changing either underlying script',()=>{
  const old={at:19,reply:'hold',plan:1,proof:false,since:8,premise:'t16'};
  const before=study.encode(old);
  assert.deepEqual(reopen(before).cursor,old);
  for (const variation of Object.keys(variations)) {
    const text=study.encode({...old,variation});
    assert.deepEqual(JSON.parse(text).history,JSON.parse(before).history);
    const saved=reopen(text);
    const view=replay(19,'hold',false,saved.study,saved.cursor.variation);
    assert.deepEqual(compareWords(view),compareWords(play(variation,19,'hold')));
  }
  for(const variation of ['bad','constructor',null,[]]) {
    assert.throws(()=>study.encode({...old,variation}));
    assert.throws(()=>play(variation));
  }
});
