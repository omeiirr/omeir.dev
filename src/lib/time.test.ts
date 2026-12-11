import { test } from 'node:test';
import assert from 'node:assert/strict';
import { timeAgo } from './time.ts';

test('timeAgo', () => {
  const now = Date.parse('2026-12-11T12:00:00Z');
  assert.equal(timeAgo('2026-12-11T11:59:30Z', now), 'just now');
  assert.equal(timeAgo('2026-12-11T11:58:00Z', now), '2m ago');
  assert.equal(timeAgo('2026-12-11T09:00:00Z', now), '3h ago');
  assert.equal(timeAgo('2026-12-06T07:31:45Z', now), '5d ago');
  assert.equal(timeAgo('2026-09-01T00:00:00Z', now), '3mo ago');
});
