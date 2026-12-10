export function isActiveAppointmentSlotConflict(error) {
  return error?.code === '23505' && error?.constraint === 'uq_active_doctor_slot';
}
