import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { canTransitionAppointmentStatus } from '../../backend/utils/appointmentStatus.js';

describe('appointment status transitions', () => {
  it('allows pending appointments to be confirmed or cancelled', () => {
    assert.equal(canTransitionAppointmentStatus('pending', 'confirmed'), true);
    assert.equal(canTransitionAppointmentStatus('pending', 'cancelled'), true);
  });

  it('allows confirmed appointments to be completed or cancelled', () => {
    assert.equal(canTransitionAppointmentStatus('confirmed', 'completed'), true);
    assert.equal(canTransitionAppointmentStatus('confirmed', 'cancelled'), true);
  });

  it('prevents reopening terminal appointments', () => {
    assert.equal(canTransitionAppointmentStatus('completed', 'confirmed'), false);
    assert.equal(canTransitionAppointmentStatus('cancelled', 'confirmed'), false);
    assert.equal(canTransitionAppointmentStatus('completed', 'cancelled'), false);
  });

  it('rejects unknown statuses', () => {
    assert.equal(canTransitionAppointmentStatus('unknown', 'confirmed'), false);
  });
});
