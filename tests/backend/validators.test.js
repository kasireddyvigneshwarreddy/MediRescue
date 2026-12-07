import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isStrongPassword,
  isValidEmail,
  isValidIsoDate,
  isValidPhone,
  normalizeFacilities,
  parsePositiveInt,
  slugify,
} from '../../backend/utils/validators.js';
import { buildSlotsFromWindows } from '../../backend/utils/slotGenerator.js';

describe('Backend Validators', () => {
  it('validates email formats accurately', () => {
    assert.equal(isValidEmail('patient@medirescue.dev'), true);
    assert.equal(isValidEmail('invalid-email'), false);
    assert.equal(isValidEmail(''), false);
  });

  it('enforces strong passwords with letters and digits', () => {
    assert.equal(isStrongPassword('Patient123'), true);
    assert.equal(isStrongPassword('short1'), false);
    assert.equal(isStrongPassword('onlyletters'), false);
    assert.equal(isStrongPassword('12345678'), false);
  });

  it('validates phone numbers and ISO dates', () => {
    assert.equal(isValidPhone('+91-9800000101'), true);
    assert.equal(isValidPhone('123'), false);
    assert.equal(isValidIsoDate('2026-12-25'), true);
    assert.equal(isValidIsoDate('2026-02-30'), false);
  });

  it('parses positive integers and normalizes facilities/slugs', () => {
    assert.equal(parsePositiveInt('42'), 42);
    assert.equal(parsePositiveInt('-3'), null);
    assert.equal(parsePositiveInt('abc'), null);
    assert.equal(slugify('Sunrise Care Hospital!'), 'sunrise-care-hospital');
    assert.deepEqual(normalizeFacilities('ICU, MRI, Pharmacy '), ['ICU', 'MRI', 'Pharmacy']);
  });
});

describe('Slot Generator', () => {
  it('generates sorted slots and marks booked slots unavailable', () => {
    const windows = [
      { start_time: '09:30:00', end_time: '11:00:00', slot_duration_minutes: 30, is_active: true },
      { start_time: '16:00:00', end_time: '17:00:00', slot_duration_minutes: 30, is_active: true },
    ];
    const slots = buildSlotsFromWindows(windows, ['10:00', '16:30']);

    assert.deepEqual(slots, [
      { time: '09:30', available: true },
      { time: '10:00', available: false },
      { time: '10:30', available: true },
      { time: '16:00', available: true },
      { time: '16:30', available: false },
    ]);
  });
});
