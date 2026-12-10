import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateAvailabilityWindows } from '../../backend/utils/availability.js';

describe('doctor availability validation', () => {
  it('accepts non-overlapping weekday schedules', () => {
    assert.equal(validateAvailabilityWindows([
      { dayOfWeek: 1, startTime: '09:00', endTime: '12:00', slotDurationMinutes: 30 },
      { dayOfWeek: 1, startTime: '13:00', endTime: '17:00', slotDurationMinutes: 30 },
      { dayOfWeek: 2, startTime: '10:00', endTime: '14:00' },
    ]), null);
  });

  it('rejects invalid day, time, and duration values', () => {
    assert.match(validateAvailabilityWindows([{ dayOfWeek: 7, startTime: '09:00', endTime: '10:00' }]), /dayOfWeek/);
    assert.match(validateAvailabilityWindows([{ dayOfWeek: 1, startTime: '9am', endTime: '10:00' }]), /HH:MM/);
    assert.match(validateAvailabilityWindows([{ dayOfWeek: 1, startTime: '09:00', endTime: '10:00', slotDurationMinutes: 5 }]), /duration/);
  });

  it('rejects reversed and overlapping windows', () => {
    assert.match(validateAvailabilityWindows([{ dayOfWeek: 1, startTime: '11:00', endTime: '10:00' }]), /end after/);
    assert.match(validateAvailabilityWindows([
      { dayOfWeek: 1, startTime: '09:00', endTime: '12:00' },
      { dayOfWeek: 1, startTime: '11:30', endTime: '13:00' },
    ]), /overlap/);
  });
});
