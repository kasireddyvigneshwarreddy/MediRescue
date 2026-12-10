import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildPaginationMetadata, paginateArray, parsePagination } from '../../backend/utils/pagination.js';

describe('Pagination utilities', () => {
  it('uses safe defaults when page parameters are absent or invalid', () => {
    assert.deepEqual(parsePagination({}), { page: 1, pageSize: 10, offset: 0, limit: 10 });
    assert.deepEqual(parsePagination({ page: '-2', pageSize: 'NaN' }), { page: 1, pageSize: 10, offset: 0, limit: 10 });
  });

  it('caps requested page sizes and calculates offsets', () => {
    assert.deepEqual(parsePagination({ page: '3', pageSize: '500' }), {
      page: 3, pageSize: 100, offset: 200, limit: 100,
    });
  });

  it('returns accurate navigation metadata for empty and populated results', () => {
    assert.deepEqual(buildPaginationMetadata({ page: 1, pageSize: 10, totalItems: 0 }), {
      page: 1, pageSize: 10, totalItems: 0, totalPages: 0,
      hasPreviousPage: false, hasNextPage: false,
    });
    assert.deepEqual(buildPaginationMetadata({ page: 2, pageSize: 10, totalItems: 25 }), {
      page: 2, pageSize: 10, totalItems: 25, totalPages: 3,
      hasPreviousPage: true, hasNextPage: true,
    });
  });

  it('paginates arrays without mutating the source', () => {
    const source = [1, 2, 3, 4, 5];
    assert.deepEqual(paginateArray(source, { offset: 2, limit: 2 }), [3, 4]);
    assert.deepEqual(source, [1, 2, 3, 4, 5]);
  });
});
