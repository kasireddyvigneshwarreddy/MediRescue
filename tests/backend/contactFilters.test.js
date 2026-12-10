import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateContactMessageFilters } from '../../backend/utils/contactFilters.js';

describe('contact message date filters', () => {
  it('accepts empty and valid inclusive date ranges', () => {
    assert.equal(validateContactMessageFilters({}), null);
    assert.equal(validateContactMessageFilters({ dateFrom: '2026-12-01', dateTo: '2026-12-31' }), null);
  });

  it('rejects invalid dates and reversed ranges', () => {
    assert.match(validateContactMessageFilters({ dateFrom: '2026-02-30' }), /YYYY-MM-DD/);
    assert.match(validateContactMessageFilters({ dateFrom: '2026-12-31', dateTo: '2026-12-01' }), /on or before/);
  });
});
