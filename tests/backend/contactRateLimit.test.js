import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_only_jwt_secret_for_automated_suite_12345';
const require = createRequire(new URL('../../backend/package.json', import.meta.url));
const request = require('supertest');
const { default: app } = await import('../../backend/app.js');

describe('Contact submission rate limit', () => {
  it('allows five submissions per client and returns 429 for the sixth', async () => {
    for (let i = 0; i < 5; i += 1) {
      const response = await request(app).post('/api/contact').send({ website: 'bot-filled-honeypot' });
      assert.equal(response.status, 200);
    }
    const limited = await request(app).post('/api/contact').send({ website: 'bot-filled-honeypot' });
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers['retry-after']) > 0);
  });
});
