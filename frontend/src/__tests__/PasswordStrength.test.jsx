import { describe, expect, it } from 'vitest';
import { getPasswordStrength } from '../components/PasswordStrength';

describe('getPasswordStrength', () => {
  it('scores an empty password as not set', () => {
    expect(getPasswordStrength()).toMatchObject({ passed: 0, label: 'Not set' });
  });

  it('recognizes the minimum letter and number requirements', () => {
    expect(getPasswordStrength('Password123').passed).toBe(4);
    expect(getPasswordStrength('Password123!').label).toBe('Strong');
  });

  it('reports each unmet requirement for weak passwords', () => {
    const result = getPasswordStrength('abc');
    expect(result.label).toBe('Weak');
    expect(result.checks.filter((item) => !item.passed)).toHaveLength(4);
  });
});
