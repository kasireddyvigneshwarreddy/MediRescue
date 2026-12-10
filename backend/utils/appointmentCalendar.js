export function escapeIcsText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsUtc(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function createAppointmentCalendarEvent(appointment, { now = new Date() } = {}) {
  const date = String(appointment.appointment_date).slice(0, 10);
  const time = String(appointment.time_slot).slice(0, 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    throw new TypeError('Appointment date and time must be valid ISO date and HH:MM time values.');
  }

  const start = new Date(`${date}T${time}:00+05:30`);
  if (Number.isNaN(start.getTime())) throw new TypeError('Appointment date and time are invalid.');
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const doctor = appointment.doctor_name || 'Your doctor';
  const hospital = appointment.hospital_name || 'MediRescue hospital';
  const location = [appointment.hospital_address, appointment.hospital_city].filter(Boolean).join(', ');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MediRescue//Appointment Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:medirescue-appointment-${appointment.id}@medirescue.local`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(`Medical appointment with ${doctor}`)}`,
    `DESCRIPTION:${escapeIcsText(`MediRescue appointment #${appointment.id} (${appointment.status || 'scheduled'}).`)}`,
    `LOCATION:${escapeIcsText(location || hospital)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.join('\r\n')}\r\n`;
}
