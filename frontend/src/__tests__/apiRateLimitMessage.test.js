import { describe, expect, it } from 'vitest';
import { getErrorMessage } from '../services/api';

describe('API rate-limit error messages', () => {
  it('includes the server retry delay when a 429 response provides it', () => {
    expect(getErrorMessage({ response: { status: 429, headers: { 'retry-after': '45' } } }))
      .toBe('Too many requests. Please try again in 45 seconds.');
  });

  it('provides a useful fallback when retry timing is unavailable', () => {
    expect(getErrorMessage({ response: { status: 429, headers: {} } }))
      .toBe('Too many requests. Please wait a moment and try again.');
  });
});
