import { describe, expect, it } from 'vitest';
import { getTelephoneHref } from '../components/EmergencyCallButton';

describe('getTelephoneHref', () => {
  it('normalizes common phone formatting for tel links', () => {
    expect(getTelephoneHref('+91 80-4000-0112')).toBe('tel:+918040000112');
    expect(getTelephoneHref('(080) 4000 0112')).toBe('tel:08040000112');
  });

  it('rejects malformed or unsafe phone values', () => {
    for (const value of [null, '', 'call 112', '12345', '12345678901234567', '+91-abc-112']) {
      expect(getTelephoneHref(value)).toBeNull();
    }
  });
});
