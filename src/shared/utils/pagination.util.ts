import { Meta } from '../interceptors/transform.interceptor';
import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from '../dto/pagination-query.dto';

export interface NormalizedPagination {
    page: number;
    limit: number;
    skip: number;
}

export function normalizePagination(
    page?: number,
    limit?: number,
): NormalizedPagination {
    const normalizedPage = Math.max(DEFAULT_PAGE, page ?? DEFAULT_PAGE);
    const normalizedLimit = Math.min(
        MAX_LIMIT,
        Math.max(1, limit ?? DEFAULT_LIMIT),
    );

    return {
        page: normalizedPage,
        limit: normalizedLimit,
        skip: (normalizedPage - 1) * normalizedLimit,
    };
}

export function buildPaginationMeta(
    total: number,
    page: number,
    limit: number,
): Meta {
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
        total,
        page,
        limit,
        pageCount: totalPages,
        totalPages,
        hasPreviousPage: page > 1,
        hasNextPage: page < totalPages,
    };
}
