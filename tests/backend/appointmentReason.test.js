import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getAppointmentReasonValidationError } from '../../backend/utils/validators.js';

describe('appointment reason validation', () => {
  it('requires a useful reason and accepts valid text', () => {
    assert.match(getAppointmentReasonValidationError('No'), /briefly describe/);
    assert.equal(getAppointmentReasonValidationError('Routine follow-up consultation'), null);
  });

  it('rejects reasons that exceed the storage-safe limit', () => {
    assert.match(getAppointmentReasonValidationError('x'.repeat(1001)), /1000 characters/);
  });
});
