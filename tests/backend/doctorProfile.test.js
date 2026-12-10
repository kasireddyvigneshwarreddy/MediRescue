import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getDoctorProfileValidationError } from '../../backend/utils/validators.js';

describe('doctor profile validation', () => {
  const valid = {
    hospitalId: 1, fullName: 'Dr. Aarav Sharma', email: 'aarav@example.com',
    phone: '+91-9876543210', specialization: 'Cardiology', qualifications: 'MBBS, DM',
    experienceYears: 14, consultationFee: 900, bio: 'Consultant cardiologist.',
  };

  it('accepts valid doctor profiles and partial updates', () => {
    assert.equal(getDoctorProfileValidationError(valid), null);
    assert.equal(getDoctorProfileValidationError({ consultationFee: 1200 }, { partial: true }), null);
  });

  it('rejects invalid hospital, email, and phone values', () => {
    assert.match(getDoctorProfileValidationError({ ...valid, hospitalId: 0 }), /hospital/);
    assert.match(getDoctorProfileValidationError({ ...valid, email: 'invalid' }), /email/);
    assert.match(getDoctorProfileValidationError({ ...valid, phone: 'invalid' }), /phone/);
  });

  it('rejects out-of-range experience and consultation fees', () => {
    assert.match(getDoctorProfileValidationError({ ...valid, experienceYears: 71 }), /70 years/);
    assert.match(getDoctorProfileValidationError({ ...valid, consultationFee: -1 }), /fee/);
    assert.match(getDoctorProfileValidationError({ consultationFee: Infinity }, { partial: true }), /fee/);
  });

  it('requires core fields on create and enforces profile text limits', () => {
    assert.match(getDoctorProfileValidationError({}), /hospitalId is required/);
    assert.match(getDoctorProfileValidationError({ ...valid, bio: 'x'.repeat(3001) }), /3000 characters/);
  });
});
