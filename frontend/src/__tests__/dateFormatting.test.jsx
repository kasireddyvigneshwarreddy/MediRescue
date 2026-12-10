import { describe, expect, it } from 'vitest';
import { formatDate, formatTime } from '../utils/date';

describe('India-local date formatting', () => {
  it('formats ISO date-only values without shifting the calendar day', () => {
    expect(formatDate('2027-01-15')).toBe('15 Jan 2027');
  });

  it('formats appointment times in a readable 12-hour format', () => {
    expect(formatTime('14:05:00')).toMatch(/02:05 pm/i);
  });

  it('returns a safe placeholder for invalid values', () => {
    expect(formatDate('not-a-date')).toBe('—');
    expect(formatTime('invalid')).toBe('—');
  });
});
