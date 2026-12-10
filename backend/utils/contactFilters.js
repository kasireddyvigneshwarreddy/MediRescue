import { isValidIsoDate } from './validators.js';

export function validateContactMessageFilters({ dateFrom = '', dateTo = '' } = {}) {
  if (dateFrom && !isValidIsoDate(dateFrom)) return 'dateFrom must use YYYY-MM-DD format.';
  if (dateTo && !isValidIsoDate(dateTo)) return 'dateTo must use YYYY-MM-DD format.';
  if (dateFrom && dateTo && dateFrom > dateTo) return 'dateFrom must be on or before dateTo.';
  return null;
}
