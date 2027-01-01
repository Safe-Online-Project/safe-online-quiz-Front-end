import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDurationSeconds } from '../js/attempt-duration.js';

test('shows a less-than-one-minute label instead of zero', () => {
  assert.equal(formatDurationSeconds(0), '<1 min');
  assert.equal(formatDurationSeconds(59), '<1 min');
});

test('rounds longer attempt durations to minutes', () => {
  assert.equal(formatDurationSeconds(60), '1 min');
  assert.equal(formatDurationSeconds(90), '2 min');
});

test('does not turn missing or invalid durations into zero', () => {
  assert.equal(formatDurationSeconds(null), '—');
  assert.equal(formatDurationSeconds(undefined), '—');
  assert.equal(formatDurationSeconds(-1), '—');
});

test('formats short durations in Khmer', () => {
  assert.equal(formatDurationSeconds(12, 'km'), 'តិចជាង 1 នាទី');
  assert.equal(formatDurationSeconds(60, 'km'), '1 នាទី');
});
