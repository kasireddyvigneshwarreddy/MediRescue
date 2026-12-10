import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { requestContext } from '../../backend/middleware/requestContext.js';

describe('request correlation context', () => {
  it('accepts a safe caller-provided request ID', () => {
    const req = { get: () => 'support-ticket_42' };
    const headers = {};
    const res = { setHeader: (name, value) => { headers[name] = value; } };
    requestContext(req, res, () => {});
    assert.equal(req.requestId, 'support-ticket_42');
    assert.equal(headers['X-Request-Id'], 'support-ticket_42');
  });

  it('replaces malformed request IDs with a generated UUID', () => {
    const req = { get: () => 'bad request id with spaces' };
    const headers = {};
    const res = { setHeader: (name, value) => { headers[name] = value; } };
    requestContext(req, res, () => {});
    assert.match(req.requestId, /^[0-9a-f-]{36}$/);
    assert.equal(headers['X-Request-Id'], req.requestId);
  });
});
