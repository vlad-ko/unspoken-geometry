import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = readFileSync(new URL('../public/dictionary.html', import.meta.url), 'utf8');
const source = file.split('// Begin dictionary model')[1].split('// End dictionary model')[0];
const { example, readTurn, review, traits, ride, suggest } = await import(
  'data:text/javascript;base64,' + Buffer.from(source + '\nexport { example, readTurn, review, traits, ride, suggest };').toString('base64')
);

test('different words can express the same five states', () => {
  for (let j = 0; j < 5; j++) {
    assert.deepEqual(traits(readTurn(example(0), j)), traits(readTurn(example(1), j)));
  }
  assert.deepEqual(traits(readTurn(example(0), 4)), [4, 2, 1, 0, 0]);
});

test('all pairs share an opening, then diverge without rewriting earlier evidence', () => {
  for (const topic of [0, 1, 2]) {
    const a = example(topic), b = example(topic, true);
    assert.deepEqual(a.lines.slice(0,3), b.lines.slice(0,3));
    for (let i = 0; i < 5; i++) {
      assert.equal(JSON.stringify(readTurn(a,i)) === JSON.stringify(readTurn(b,i)), i < 3);
      assert.ok(a.lines[i].back == null || a.lines[i].back < i);
      assert.ok(b.lines[i].back == null || b.lines[i].back < i);
    }
    assert.equal(review(a,1).first,1);
    assert.equal(review(a,1).named,-1);
    assert.equal(review(a,2).named,2);
    assert.equal(review(b,4).confirmed,-1);
    assert.equal(review(a,4).confirmed,4);
    assert.deepEqual(readTurn(a,1),readTurn(b,1));
    assert.equal(readTurn(b,4).history,true);
  }
});

test('emphasis, history and agreement can vary independently of the bridge', () => {
  const a = example(2);
  assert.deepEqual(readTurn(a,2).emphasis,[true,false]);
  assert.deepEqual(readTurn(a,4).emphasis,[false,false]);
  a.history = '';
  a.lines[4].stance = 1;
  assert.deepEqual(traits(readTurn(a,4)), [4,1,0,0,0]);
});

test('wording cues suggest limited labels and allow uncertainty', () => {
  assert.deepEqual(suggest('Perhaps.'), {link:null,stance:null});
  assert.equal(suggest('Exactly.', 0).link, null);
  assert.equal(suggest('So you mean the quote?').link, 3);
  assert.deepEqual(suggest('Exactly. I still disagree.',3), {link:4,stance:2});
  assert.equal(suggest("That’s not what I meant.").link, 2);
});

test('the same ride gains context at 04 and loses it again on rewind',()=>{
  for (const seconds of [1,4]) for (const include of [true,false]) {
    for (const i of [0,1,2,3,4,3,2,1,0]) {
      const a=ride(0,i,include,seconds), b=ride(1,i,include,seconds);
      assert.deepEqual(a.lines,b.lines);
      assert.equal(a.pause,i===0?null:seconds);
      const state=readTurn(a,i);
      assert.deepEqual({...state,history:false},readTurn(b,i));
      assert.equal(state.history,include&&i>=3);
      if(include&&i>=3){
        assert.equal(a.title,'Old friends');
        assert.equal(b.title,'First meeting');
        assert.match(a.note,/Years ago/);
        assert.match(b.note,/first time/);
      } else {
        assert.deepEqual(a,b);
        assert.equal(a.title,'Unknown history');
        assert.equal(a.note,'');
        assert.doesNotMatch(JSON.stringify(a),/Years ago|first meeting|first time|old friends/i);
      }
    }
  }
});

test('a longer silence changes no reading or speaker geometry',()=>{
  for (const k of [0,1]) for(let i=0;i<5;i++){
    const short=ride(k,i,true,1), long=ride(k,i,true,4);
    assert.deepEqual(short.lines,long.lines);
    assert.deepEqual(readTurn(short,i),readTurn(long,i));
  }
});

import {rideChannels, rideView} from '../public/ride-channels.mjs';
import {compareChannels} from '../public/visual-channels.mjs';

test('only the disclosed note distinguishes a first meeting from missing history',()=>{
  for(const panel of [0,1]){
    const shown=ride(panel,3,true,4);
    const absent=ride(panel,3,false,4);
    const [history,pause]=compareChannels(rideChannels(absent),rideChannels(shown));
    assert.equal(history.before,null);
    assert.equal(history.after,panel===0);
    assert.ok(history.evidenceChanged);
    assert.equal(pause.changed,false);
    const view=rideView(shown);
    assert.equal(view.arcs,readTurn(shown,3).history);
    assert.equal(view.evidence.text,shown.note);
    assert.equal(view.evidence.id,history.sources[0]);
    assert.equal(view.evidence.turn,4);
    assert.equal(rideView(absent).evidence,null);
    assert.deepEqual(rideView(ride(panel,2,true,4)),rideView(absent));
    assert.deepEqual(rideView(shown,true),{arcs:panel===0});
  }
});

test('the timing key changes independently and has no source before the reply',()=>{
  const opening=rideView(ride(0,0,true,4));
  assert.equal(opening.pause.value,null);
  assert.deepEqual(opening.pause.sources,[]);
  const [history,pause]=compareChannels(...[1,4].map(s=>rideChannels(ride(0,3,true,s))));
  assert.equal(history.changed,false);
  assert.equal(history.evidenceChanged,false);
  assert.equal(pause.changed,true);
  assert.deepEqual([pause.before,pause.after],[1,4]);
  assert.deepEqual(pause.sources,['script@02']);
});
