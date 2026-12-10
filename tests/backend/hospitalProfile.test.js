import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getHospitalProfileValidationError } from '../../backend/utils/validators.js';

describe('hospital profile validation', () => {
  const valid = {
    name: 'Sunrise Care Medical Center', description: 'A multispecialty healthcare center.',
    address: '120 Healthcare Avenue', city: 'Bengaluru', state: 'Karnataka',
    phone: '+91-80-4100-1001', emergencyPhone: '+91-1080000000', email: 'help@sunrise.example',
    pincode: '560038', facilities: ['ICU', 'Emergency'], bedCapacity: 220, rating: 4.7,
  };

  it('accepts a valid hospital record and partial update', () => {
    assert.equal(getHospitalProfileValidationError(valid), null);
    assert.equal(getHospitalProfileValidationError({ rating: 4.2 }, { partial: true }), null);
  });

  it('rejects invalid phone, email, and postal code values', () => {
    assert.match(getHospitalProfileValidationError({ ...valid, phone: 'bad' }), /phone/);
    assert.match(getHospitalProfileValidationError({ ...valid, email: 'bad' }), /email/);
    assert.match(getHospitalProfileValidationError({ ...valid, pincode: '!' }), /postal code/);
  });

  it('bounds capacity and rating values', () => {
    assert.match(getHospitalProfileValidationError({ ...valid, bedCapacity: -1 }), /capacity/);
    assert.match(getHospitalProfileValidationError({ ...valid, rating: 5.1 }), /rating/);
  });

  it('limits facility count and facility label length', () => {
    assert.match(getHospitalProfileValidationError({ facilities: Array(51).fill('ICU') }, { partial: true }), /50 facilities/);
    assert.match(getHospitalProfileValidationError({ facilities: ['x'.repeat(81)] }, { partial: true }), /80 characters/);
  });
});
