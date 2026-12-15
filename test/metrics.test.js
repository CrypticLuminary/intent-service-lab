import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../evaluation/metrics.js';

test('counts wrong and unknown predictions in per-class metrics', () => {
  const result = summarize([
    { expected: 'a', predicted: 'a' },
    { expected: 'a', predicted: 'unknown' },
    { expected: 'b', predicted: 'a' },
    { expected: 'b', predicted: 'b' }
  ]);
  assert.equal(result.accuracy, 0.5);
  assert.equal(result.unknown, 1);
  assert.equal(result.classes[0].precision, 0.5);
  assert.equal(result.classes[0].recall, 0.5);
  assert.equal(result.classes[1].precision, 1);
  assert.equal(result.classes[1].recall, 0.5);
  assert.ok(Math.abs(result.macroF1 - 7 / 12) < 1e-12);
});

test('rejects empty evaluations', () => {
  assert.throws(() => summarize([]), /at least one/);
});

