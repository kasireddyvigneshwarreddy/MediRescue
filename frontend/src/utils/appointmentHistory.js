export function filterAppointmentsByStatus(appointments = [], status = 'all') {
  if (status === 'all') return appointments;
  return appointments.filter((appointment) => appointment.status === status);
}
