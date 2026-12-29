import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = readFileSync(new URL('../public/dictionary.html', import.meta.url), 'utf8');
const source = file.split('// Begin dictionary model')[1].split('// End dictionary model')[0];
const { example, readTurn, review, traits, suggest } = await import(
  'data:text/javascript;base64,' + Buffer.from(source + '\nexport { example, readTurn, review, traits, suggest };').toString('base64')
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
