const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

export function parsePagination(query = {}, options = {}) {
  const defaultPage = options.defaultPage ?? DEFAULT_PAGE;
  const defaultPageSize = options.defaultPageSize ?? DEFAULT_PAGE_SIZE;
  const maxPageSize = options.maxPageSize ?? MAX_PAGE_SIZE;
  const pageValue = Number(query.page ?? defaultPage);
  const pageSizeValue = Number(query.pageSize ?? query.limit ?? defaultPageSize);

  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : defaultPage;
  const pageSize = Number.isSafeInteger(pageSizeValue) && pageSizeValue > 0
    ? Math.min(pageSizeValue, maxPageSize)
    : defaultPageSize;

  return { page, pageSize, offset: (page - 1) * pageSize, limit: pageSize };
}

export function buildPaginationMetadata({ page, pageSize, totalItems }) {
  const total = Math.max(0, Number(totalItems) || 0);
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  return {
    page,
    pageSize,
    totalItems: total,
    totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
    hasNextPage: page < totalPages,
  };
}

export function paginateArray(items, pagination) {
  const { offset, limit } = pagination;
  return items.slice(offset, offset + limit);
}
