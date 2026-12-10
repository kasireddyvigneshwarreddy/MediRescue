import { describe, expect, it } from 'vitest';
import { getDateRangePreset } from '../components/DateRangePresets';

describe('getDateRangePreset', () => {
  const now = new Date(2026, 11, 10, 12, 0, 0);

  it('returns a single-day range for Today', () => {
    expect(getDateRangePreset('today', now)).toEqual({ dateFrom: '2026-12-10', dateTo: '2026-12-10' });
  });

  it('returns inclusive 7-day and 30-day ranges', () => {
    expect(getDateRangePreset('week', now)).toEqual({ dateFrom: '2026-12-10', dateTo: '2026-12-16' });
    expect(getDateRangePreset('month', now)).toEqual({ dateFrom: '2026-12-10', dateTo: '2027-01-08' });
  });

  it('clears both dates for all dates', () => {
    expect(getDateRangePreset('all', now)).toEqual({ dateFrom: '', dateTo: '' });
  });
});
