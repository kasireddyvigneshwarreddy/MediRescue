import { describe, expect, it } from 'vitest';
import { getProfileCompletion } from '../utils/profileCompletion';

describe('getProfileCompletion', () => {
  it('returns zero completion for an empty profile', () => {
    expect(getProfileCompletion()).toEqual({
      completed: 0,
      total: 9,
      percentage: 0,
      missingFields: [
        'Full name', 'Phone number', 'Date of birth', 'Gender', 'Blood group',
        'Address', 'City', 'Emergency contact name', 'Emergency contact phone',
      ],
    });
  });

  it('calculates completion and missing fields from saved profile data', () => {
    const result = getProfileCompletion({ full_name: 'Ananya', phone: '+919800000000', city: 'Guntur' });
    expect(result.completed).toBe(3);
    expect(result.percentage).toBe(33);
    expect(result.missingFields).toContain('Blood group');
  });

  it('counts whitespace-only values as incomplete', () => {
    expect(getProfileCompletion({ full_name: '   ' }).completed).toBe(0);
  });
});
