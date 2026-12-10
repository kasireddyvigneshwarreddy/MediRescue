import { isValidIsoDate } from './validators.js';

const STATUSES = new Set(['pending', 'confirmed', 'completed', 'cancelled']);

export function validateAppointmentListFilters({ status = '', dateFrom = '', dateTo = '' } = {}) {
  if (status && !STATUSES.has(status)) return 'Invalid appointment status filter.';
  if (dateFrom && !isValidIsoDate(dateFrom)) return 'dateFrom must use YYYY-MM-DD format.';
  if (dateTo && !isValidIsoDate(dateTo)) return 'dateTo must use YYYY-MM-DD format.';
  if (dateFrom && dateTo && dateFrom > dateTo) return 'dateFrom must be on or before dateTo.';
  return null;
}
