import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as porch from '../public/threads.mjs';
import * as booking from '../public/position.mjs';
import {planCheck,readingCheck} from '../public/evidence.mjs';

const digest = contents => createHash('sha256').update(contents).digest('hex');

test('the browser modules match the pinned Synaplicity source files', () => {
  const files = {
    'minimum.mjs':'685e37b403e2e05e60552adf675afed3c93485b522d7a23ec651083c77bfd5ee',
    'history.mjs':'c648ccc4a9a40706e3235cdccc434b8727708ae4351a54fcc66e362b73d4029d',
    'language.mjs':'918582a37b0fddcd7cdc32a7cbef9b3f875a0f28ca7a0f977d33a12c8d573dab',
    'query.mjs':'5ad44b28b604e901a73c72eeb718d42669bcc6b4d021cb19675aaa52b7014d12'
  };
  for (const [file,hash] of Object.entries(files)) {
    const url = new URL('../public/vendor/synaplicity/'+file,import.meta.url);
    assert.equal(digest(readFileSync(url)),hash);
  }
});

// Compare with the complete logical output recorded at the parent revision.
// See docs/synaplicity.md for the independent, per-view parity check.
test('all 72 porch views retain their projections and phrase addresses', () => {
  const checks = [];
  for (let at=1; at<=6; at++) for (const branch of ['week','morning'])
    for (const voice of ['none','rise','fall']) for (const interpret of [true,false]) {
      const view = porch.snapshot({at,branch,voice,interpret});
      const spans = view.notes.map(n=>porch.support(view,n.id).map(s=>s.id));
      checks.push([view,porch.project(view),spans]);
    }
  assert.equal(checks.length,72);
  assert.equal(digest(JSON.stringify(checks)),'3b71f9ebedf3bdf719224e72758049531caecc093bce937f4e0008d72ec5c0bf');
});

test('all 76 negotiation views retain the same words, options and dependencies', () => {
  const checks = [];
  for (const reply of ['book','hold']) for (const accept of [false,true])
    for (let at=1; at<=19; at++) checks.push(booking.replay(at,reply,accept));
  assert.equal(checks.length,76);
  assert.equal(digest(JSON.stringify(checks)),'069e99b714dc18b671faffdccdc82b5f9bd81253339755bcd7a8ef779a108fd5');
});

test('the reader cannot return a later turn, hidden reading or other timer', () => {
  const read = opts => porch.inspectPorch(porch.snapshot(opts));
  const early = read({at:3});
  assert.throws(()=>early.review('tea'),/Unavailable/);
  assert.throws(()=>early.impact('timer'),/Unavailable/);
  assert.throws(()=>read({interpret:false}).review('invite'),/Unavailable/);
  assert.throws(()=>read({branch:'week'}).review('later'),/Unavailable/);
  assert.deepEqual(early.impact('light'),read({at:3,branch:'morning'}).impact('light'));
  const {read:plans} = booking.inspectBooking(booking.replay(18));
  assert.throws(()=>plans.impact('t19'),/Unavailable/);
});

test('the tea invitation remains when the timer is set aside', () => {
  for (const branch of ['week','morning']) {
    const view = porch.snapshot({branch});
    const reader = porch.inspectPorch(view);
    const result = reader.impact('timer');
    const reading = readingCheck(result.rows, view.notes);
    assert.deepEqual(reading.links.map(l=>l.id),[branch==='week'?'automatic':'later']);
    assert.equal(result.rows.find(r=>r.id==='invite').change,'unchanged');
    const support = reader.review('together').rows.filter(r=>r.kind==='source');
    assert.deepEqual(support.map(r=>r.id),['light','okay','tea','mug']);
    assert.equal(view.notes.find(n=>n.id==='invite').state,'recalled');
  }
});

test('the effect of pressure differs from the effect of missing staff', () => {
  const view = booking.replay(19);
  const {comparison,read} = booking.inspectBooking(view);
  assert.deepEqual(planCheck(comparison.rows).links.map(l=>l.id),[0]);
  assert.deepEqual(planCheck(read.impact('t2').rows).links.map(l=>l.id),[1]);
  assert.deepEqual(planCheck(read.impact('t11').rows).links,[]);
  assert.equal(comparison.rows.find(r=>r.id==='monday').after.status,'supported');
  assert.equal(comparison.rows.find(r=>r.id==='sole').change,'lost');
  assert.equal(booking.replay(19,'book',false).options[0].state,'unknown');
  assert.deepEqual(read.review('monday').rows.filter(r=>r.kind==='source').map(r=>r.id),['t2','t3','t9']);
  assert.equal(view.sole,true);
});
