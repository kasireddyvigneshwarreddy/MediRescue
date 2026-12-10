import { describe, expect, it } from 'vitest';
import { getLocalIsoDate } from '../utils/date';
describe('local calendar date formatting', () => {
  it('formats the local calendar components without converting to UTC', () => {
    const date = new Date(2026, 11, 10, 0, 15, 0);
    expect(getLocalIsoDate(date)).toBe('2026-12-10');
  });
  it('pads single digit month and day values', () => {
    const date = new Date(2026, 0, 5, 12, 0, 0);
    expect(getLocalIsoDate(date)).toBe('2026-01-05');
  });
});
