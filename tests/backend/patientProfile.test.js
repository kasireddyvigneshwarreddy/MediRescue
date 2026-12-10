import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPatientProfileValidationError } from '../../backend/utils/validators.js';

describe('patient profile validation', () => {
  it('accepts a valid profile update', () => {
    assert.equal(getPatientProfileValidationError({
      fullName: 'Ananya Verma',
      phone: '+91-9876543210',
      dateOfBirth: '2000-05-12',
      gender: 'Female',
      bloodGroup: 'O+',
      emergencyContactPhone: '+91-9876543211',
    }), null);
  });

  it('rejects invalid phone numbers and future dates of birth', () => {
    assert.match(getPatientProfileValidationError({ phone: 'invalid' }), /valid phone/);
    const futureDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    assert.match(getPatientProfileValidationError({ dateOfBirth: futureDate }), /future/);
  });

  it('rejects unknown gender and blood group values', () => {
    assert.match(getPatientProfileValidationError({ gender: 'unknown' }), /gender/);
    assert.match(getPatientProfileValidationError({ bloodGroup: 'X+' }), /blood group/);
  });

  it('enforces field length limits', () => {
    assert.match(getPatientProfileValidationError({ address: 'a'.repeat(501) }), /500 characters/);
    assert.match(getPatientProfileValidationError({ medicalNotes: 'a'.repeat(4001) }), /4000 characters/);
  });
});
