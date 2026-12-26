import test from 'node:test';
import assert from 'node:assert/strict';
import { length, options, snapshot, split } from '../src/experiment.ts';
import { page } from '../tools/recall.mjs';

test('both views keep the shared opening identical across endings', () => {
  for (let n = 1; n <= split; n++) {
    for (const reveal of [true, false])
      assert.equal(new Set(options.map(o => page(o, n, reveal))).size, 1);
  }
});

test('each prompt contains only the observed turns and no match hints', () => {
  for (const ending of options) {
    for (let n = 1; n <= length; n++) {
      const output = page(ending, n);
      const turns = snapshot(ending, n - 1).turns;
      assert.deepEqual(output.split('\n').slice(0, -2),
        turns.map((t, i) => `T${i + 1} · ${t.speaker} · ${t.text}`));
      assert.doesNotMatch(output, /Repeated words|No match/);
    }
  }
});

test('the reveal names only sources of the current turn in one-based numbering', () => {
  for (const ending of ['A', 'B']) assert.match(page(ending, 6, true), /No match/);
  assert.match(page('C', 6, true), /T4 · customs, officer, producer, credit$/);
  assert.match(page('A', 7, true), /T2 · budget\nT4 · customs$/);
  assert.match(page('A', 8, true), /Repeated words at T8\nT6 · movie, stars$/);
});

test('invalid requests fail without producing a transcript', () => {
  for (const turn of [0, 1.5, length + 1, NaN]) assert.throws(() => page('A', turn), RangeError);
  assert.throws(() => page('D', 1), RangeError);
});
