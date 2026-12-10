import { describe, expect, it } from 'vitest';
import { getTelephoneHref } from '../components/EmergencyCallButton';

describe('hospital telephone links', () => {
  it('normalizes common formatted phone numbers for tel links', () => {
    expect(getTelephoneHref('+91-80-4100-1001')).toBe('tel:+918041001001');
    expect(getTelephoneHref('(080) 4100 1001')).toBe('tel:08041001001');
  });

  it('rejects missing, malformed, and too-short phone numbers', () => {
    expect(getTelephoneHref('')).toBeNull();
    expect(getTelephoneHref('not-a-number')).toBeNull();
    expect(getTelephoneHref('12345')).toBeNull();
    expect(getTelephoneHref(null)).toBeNull();
  });
});
