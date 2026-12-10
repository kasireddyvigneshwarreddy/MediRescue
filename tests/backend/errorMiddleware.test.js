import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../../backend/utils/ApiError.js';
import { errorHandler, notFoundHandler } from '../../backend/middleware/errorMiddleware.js';

function responseStub() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

describe('API error middleware', () => {
  it('turns unknown routes into a structured 404 error', () => {
    let received;
    notFoundHandler({ method: 'GET', originalUrl: '/missing' }, {}, (error) => { received = error; });
    assert.equal(received.statusCode, 404);
    assert.match(received.message, /GET \/missing/);
  });

  it('maps unique constraint violations to conflict responses', () => {
    const res = responseStub();
    errorHandler({ code: '23505', constraint: 'uq_active_doctor_slot', message: 'duplicate' }, {}, res, () => {});
    assert.equal(res.statusCode, 409);
    assert.match(res.body.message, /already booked/);
  });

  it('does not expose internal errors or details in production', () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const res = responseStub();
    errorHandler({ statusCode: 500, message: 'database password leaked', details: { sql: 'SELECT secret' } }, {}, res, () => {});
    assert.equal(res.statusCode, 500);
    assert.equal(res.body.message, 'An unexpected server error occurred. Please try again later.');
    assert.equal('details' in res.body, false);
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  });

  it('preserves safe client validation messages', () => {
    const res = responseStub();
    errorHandler(new ApiError(400, 'Email is required.'), {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Email is required.');
  });
});
