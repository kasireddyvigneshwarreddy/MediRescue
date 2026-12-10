import { describe, expect, it } from 'vitest';
import { filterAppointmentsByStatus } from '../utils/appointmentHistory';

describe('filterAppointmentsByStatus', () => {
  const appointments = [
    { id: 1, status: 'confirmed' },
    { id: 2, status: 'completed' },
    { id: 3, status: 'cancelled' },
    { id: 4, status: 'confirmed' },
  ];

  it('returns all records for the all filter', () => {
    expect(filterAppointmentsByStatus(appointments, 'all')).toHaveLength(4);
  });

  it('returns only appointments with the selected status', () => {
    expect(filterAppointmentsByStatus(appointments, 'confirmed').map((item) => item.id)).toEqual([1, 4]);
  });

  it('handles an empty appointment list', () => {
    expect(filterAppointmentsByStatus([], 'pending')).toEqual([]);
  });
});
