import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createAppointmentCalendarEvent, escapeIcsText } from '../../backend/utils/appointmentCalendar.js';

describe('Appointment calendar export', () => {
  it('escapes special characters in calendar text fields', () => {
    assert.equal(
      escapeIcsText('Cardiology, follow-up; urgent\\review\nNext line'),
      'Cardiology\\, follow-up\\; urgent\\\\review\\nNext line'
    );
  });

  it('creates a UTC calendar event from an India-local appointment time', () => {
    const content = createAppointmentCalendarEvent({
      id: 42,
      appointment_date: '2027-01-15',
      time_slot: '10:30:00',
      doctor_name: 'Dr. Asha Rao',
      hospital_name: 'Sunrise Care',
      hospital_address: '10 Main Road',
      hospital_city: 'Bengaluru',
      status: 'confirmed',
    }, { now: new Date('2026-12-10T00:00:00.000Z') });

    assert.ok(content.includes('BEGIN:VCALENDAR'));
    assert.ok(content.includes('UID:medirescue-appointment-42@medirescue.local'));
    assert.ok(content.includes('DTSTART:20270115T050000Z'));
    assert.ok(content.includes('DTEND:20270115T053000Z'));
    assert.ok(content.includes('SUMMARY:Medical appointment with Dr. Asha Rao'));
    assert.ok(content.includes('LOCATION:10 Main Road\\, Bengaluru'));
    assert.ok(content.endsWith('END:VCALENDAR\r\n'));
  });

  it('rejects invalid appointment date or time values', () => {
    assert.throws(
      () => createAppointmentCalendarEvent({ id: 1, appointment_date: 'bad', time_slot: '10:00' }),
      TypeError
    );
  });
});
