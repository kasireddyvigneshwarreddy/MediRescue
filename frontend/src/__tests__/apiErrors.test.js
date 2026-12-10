import { describe, expect, it } from 'vitest';
import { getErrorMessage } from '../services/api';

describe('getErrorMessage', () => {
  it('prefers a server-provided message for API errors', () => {
    expect(getErrorMessage({ response: { data: { message: 'Appointment is unavailable.' } } }))
      .toBe('Appointment is unavailable.');
  });

  it('provides a clear message for request timeouts', () => {
    expect(getErrorMessage({ code: 'ECONNABORTED' })).toBe('The request timed out. Please try again.');
    expect(getErrorMessage({ code: 'ETIMEDOUT' })).toBe('The request timed out. Please try again.');
  });

  it('provides a connection-specific message for network failures', () => {
    expect(getErrorMessage({ code: 'ERR_NETWORK' })).toContain('Check your internet connection');
    expect(getErrorMessage({ request: {}, response: undefined })).toContain('Unable to connect');
  });

  it('uses the supplied fallback for unknown errors', () => {
    expect(getErrorMessage(new Error('opaque internal detail'), 'Please retry.')).toBe('Please retry.');
  });
});
