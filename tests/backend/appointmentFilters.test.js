import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateAppointmentListFilters } from '../../backend/utils/appointmentFilters.js';

describe('admin appointment list filters', () => {
  it('accepts supported status and inclusive date ranges', () => {
    assert.equal(validateAppointmentListFilters({ status: 'confirmed', dateFrom: '2026-12-01', dateTo: '2026-12-31' }), null);
  });

  it('rejects unknown status values', () => {
    assert.match(validateAppointmentListFilters({ status: 'archived' }), /status/);
  });

  it('rejects invalid dates and reversed date ranges', () => {
    assert.match(validateAppointmentListFilters({ dateFrom: '2026-02-30' }), /dateFrom/);
    assert.match(validateAppointmentListFilters({ dateFrom: '2026-12-20', dateTo: '2026-12-01' }), /on or before/);
  });
});
