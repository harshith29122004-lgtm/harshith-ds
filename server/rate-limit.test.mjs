import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from './rate-limit.mjs';

test('limits clients independently and resets after the window', () => {
  let clock = 0;
  const limited = createRateLimiter({ windowMs: 100, maxRequests: 2, now: () => clock });
  assert.equal(limited('a'), false);
  assert.equal(limited('a'), false);
  assert.equal(limited('a'), true);
  assert.equal(limited('b'), false);
  clock = 100;
  assert.equal(limited('a'), false);
});

test('bounded table rejects overflow and admits clients after expiry', () => {
  let clock = 0;
  const limited = createRateLimiter({ windowMs: 100, maxClients: 1, now: () => clock });
  assert.equal(limited('a'), false);
  assert.equal(limited('b'), true);
  clock = 100;
  assert.equal(limited('b'), false);
});
