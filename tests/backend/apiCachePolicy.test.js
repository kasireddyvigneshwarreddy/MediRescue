import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_only_jwt_secret_for_automated_suite_12345';
const require = createRequire(new URL('../../backend/package.json', import.meta.url));
const request = require('supertest');
const { default: app } = await import('../../backend/app.js');

describe('API response cache policy', () => {
  it('marks API responses as non-cacheable', async () => {
    const response = await request(app).get('/api/unknown-resource');
    assert.equal(response.status, 404);
    assert.match(response.headers['cache-control'], /no-store/);
    assert.equal(response.headers.pragma, 'no-cache');
    assert.equal(response.headers.expires, '0');
  });
});
