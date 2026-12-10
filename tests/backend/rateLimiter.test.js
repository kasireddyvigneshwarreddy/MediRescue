import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from '../../backend/middleware/rateLimiter.js';

function makeResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

describe('createRateLimiter', () => {
  it('allows requests up to the configured limit and rejects the next one', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2, now: () => 1000 });
    let nextCalls = 0;
    for (let i = 0; i < 2; i += 1) limiter({ ip: '127.0.0.1' }, makeResponse(), () => { nextCalls += 1; });
    const response = makeResponse();
    limiter({ ip: '127.0.0.1' }, response, () => { nextCalls += 1; });
    assert.equal(nextCalls, 2);
    assert.equal(response.statusCode, 429);
    assert.equal(response.headers['Retry-After'], '60');
  });

  it('tracks clients independently and resets expired windows', () => {
    let timestamp = 1000;
    const limiter = createRateLimiter({ windowMs: 1000, max: 1, now: () => timestamp });
    let firstNext = 0;
    limiter({ ip: 'client-a' }, makeResponse(), () => { firstNext += 1; });
    const otherClient = makeResponse();
    limiter({ ip: 'client-b' }, otherClient, () => {});
    assert.equal(otherClient.statusCode, 200);
    timestamp = 2001;
    const renewed = makeResponse();
    limiter({ ip: 'client-a' }, renewed, () => { firstNext += 1; });
    assert.equal(renewed.statusCode, 200);
    assert.equal(firstNext, 2);
  });
});
