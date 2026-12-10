import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isValidTimeSlot } from '../../backend/utils/validators.js';

describe('isValidTimeSlot', () => {
  it('accepts valid 24-hour HH:MM values', () => {
    assert.equal(isValidTimeSlot('00:00'), true);
    assert.equal(isValidTimeSlot('09:30'), true);
    assert.equal(isValidTimeSlot('23:59'), true);
    assert.equal(isValidTimeSlot(' 10:15 '), true);
  });

  it('rejects invalid hours, minutes, and malformed values', () => {
    for (const value of ['24:00', '12:60', '99:99', '9:30', '10:5', '', null, 930]) {
      assert.equal(isValidTimeSlot(value), false);
    }
  });
});
