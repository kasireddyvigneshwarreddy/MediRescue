export function validateAppointmentStatusNotes(notes) {
  if (notes == null || notes === '') return null;
  if (typeof notes !== 'string') return 'Appointment notes must be plain text.';
  if (notes.trim().length > 500) return 'Appointment notes must be 500 characters or fewer.';
  return null;
}
