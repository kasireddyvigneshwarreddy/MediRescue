const TRANSITIONS = {
  pending: new Set(['confirmed', 'cancelled']),
  confirmed: new Set(['completed', 'cancelled']),
  completed: new Set(),
  cancelled: new Set(),
};

export function canTransitionAppointmentStatus(currentStatus, nextStatus) {
  return TRANSITIONS[currentStatus]?.has(nextStatus) ?? false;
}
