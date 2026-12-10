import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_only_jwt_secret_for_automated_suite_12345';
const require = createRequire(new URL('../../backend/package.json', import.meta.url));
const request = require('supertest');
const { default: app } = await import('../../backend/app.js');

describe('MediRescue liveness endpoint', () => {
  it('returns process liveness without requiring a database connection', async () => {
    const response = await request(app).get('/api/health/live');
    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.status, 'alive');
    assert.equal(response.body.service, 'MediRescue API');
    assert.ok(response.body.timestamp);
  });
});
