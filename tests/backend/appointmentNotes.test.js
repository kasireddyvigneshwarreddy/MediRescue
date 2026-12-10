import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateAppointmentStatusNotes } from '../../backend/utils/appointmentNotes.js';

describe('appointment status note validation', () => {
  it('allows omitted and ordinary text notes', () => {
    assert.equal(validateAppointmentStatusNotes(null), null);
    assert.equal(validateAppointmentStatusNotes('Patient requested a morning slot.'), null);
  });

  it('rejects non-string values and oversized notes', () => {
    assert.match(validateAppointmentStatusNotes({ note: 'not text' }), /plain text/);
    assert.match(validateAppointmentStatusNotes('x'.repeat(501)), /500 characters/);
  });
});
