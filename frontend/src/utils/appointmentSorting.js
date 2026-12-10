export function sortAppointmentsByDate(appointments = [], order = 'newest') {
  const direction = order === 'oldest' ? 1 : -1;
  return appointments
    .map((appointment, index) => ({ appointment, index }))
    .sort((a, b) => {
      const aTime = new Date(`${String(a.appointment.appointment_date).slice(0, 10)}T${String(a.appointment.time_slot || '00:00').slice(0, 5)}:00`).getTime();
      const bTime = new Date(`${String(b.appointment.appointment_date).slice(0, 10)}T${String(b.appointment.time_slot || '00:00').slice(0, 5)}:00`).getTime();
      const aValue = Number.isNaN(aTime) ? 0 : aTime;
      const bValue = Number.isNaN(bTime) ? 0 : bTime;
      return (aValue - bValue) * direction || a.index - b.index;
    })
    .map(({ appointment }) => appointment);
}
