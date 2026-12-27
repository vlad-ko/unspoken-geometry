import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshot, length, split, options } from '../src/experiment.ts';

test('every ending shares the same state through turn five', () => {
  for (let t = 0; t < split; t++) {
    for (const option of options) assert.deepEqual(snapshot('A', t), snapshot(option, t));
  }
  assert.equal(new Set(options.map((o) => snapshot(o, split).phase)).size, 3);
});
test('seeking back restores the same state without future links', () => {
  const original = snapshot('B', 3);
  snapshot('B', length - 1);
  assert.deepEqual(snapshot('B', 3), original);
  for (const ending of options)
    for (let i = 0; i < length; i++) {
      const state = snapshot(ending, i);
      assert.equal(state.turns.length, i + 1);
      assert.ok(state.threads.every((t) => t.from < t.to && t.to <= i));
    }
});
test('the repetition control links its two identical references', () => {
  assert.deepEqual(snapshot('C', 5).threads.find((t) => t.from === 3 && t.to === 5)?.words, [
    'customs',
    'officer',
    'producer',
    'credit',
  ]);
});
test('bounds are checked', () => {
  for (const n of [-1, 0.5, length]) assert.throws(() => snapshot('A', n), RangeError);
});
