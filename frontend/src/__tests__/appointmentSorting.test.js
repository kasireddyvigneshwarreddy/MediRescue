import { describe, expect, it } from 'vitest';
import { sortAppointmentsByDate } from '../utils/appointmentSorting';

describe('sortAppointmentsByDate', () => {
  const appointments = [
    { id: 1, appointment_date: '2027-01-20', time_slot: '09:00' },
    { id: 2, appointment_date: '2027-01-10', time_slot: '10:00' },
    { id: 3, appointment_date: '2027-01-20', time_slot: '11:00' },
  ];

  it('sorts newest appointments first by default', () => {
    expect(sortAppointmentsByDate(appointments).map((item) => item.id)).toEqual([3, 1, 2]);
  });

  it('sorts oldest appointments first when requested', () => {
    expect(sortAppointmentsByDate(appointments, 'oldest').map((item) => item.id)).toEqual([2, 1, 3]);
  });

  it('does not mutate the source array', () => {
    const copy = [...appointments];
    sortAppointmentsByDate(appointments);
    expect(appointments).toEqual(copy);
  });
});
