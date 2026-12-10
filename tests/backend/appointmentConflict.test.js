import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isActiveAppointmentSlotConflict } from '../../backend/utils/appointmentConflict.js';

describe('appointment slot database conflict mapping', () => {
  it('recognizes the active doctor-slot unique constraint', () => {
    assert.equal(isActiveAppointmentSlotConflict({ code: '23505', constraint: 'uq_active_doctor_slot' }), true);
  });

  it('does not classify unrelated unique or database errors as booking conflicts', () => {
    assert.equal(isActiveAppointmentSlotConflict({ code: '23505', constraint: 'users_email_key' }), false);
    assert.equal(isActiveAppointmentSlotConflict({ code: '08006', constraint: 'uq_active_doctor_slot' }), false);
    assert.equal(isActiveAppointmentSlotConflict(null), false);
  });
});
