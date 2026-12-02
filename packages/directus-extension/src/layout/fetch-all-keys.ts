import type { Filter } from '@directus/types';
import type { ItemKey } from './sheet-url.js';

/** The slice of the `useApi()` axios instance this module uses. */
export interface ApiLike {
  get(
    url: string,
    config?: { params?: Record<string, unknown> }
  ): Promise<{ data: unknown }>;
}

export interface AllKeys {
  keys: ItemKey[];
  /** How many items match the filter — more than `keys.length` when truncated. */
  total: number;
  truncated: boolean;
}

/**
 * Every key of the current filter, for "print all". Capped by `max_items`
 * (which also keeps the request under `QUERY_LIMIT_MAX`); the caller warns
 * when truncated.
 */
export async function fetchAllKeys(
  api: ApiLike,
  collection: string,
  keyField: string,
  query: { filter: Filter | null; search: string | null },
  maxItems: number
): Promise<AllKeys> {
  const params: Record<string, unknown> = {
    fields: [keyField],
    limit: maxItems,
    meta: 'filter_count',
    sort: [keyField],
  };
  if (query.filter) params.filter = query.filter;
  if (query.search) params.search = query.search;

  const response = (await api.get(`/items/${collection}`, { params })).data as {
    data?: Array<Record<string, unknown>>;
    meta?: { filter_count?: number };
  };
  const keys = (response.data ?? []).map((row) => row[keyField] as ItemKey);
  const total = response.meta?.filter_count ?? keys.length;
  return { keys, total, truncated: total > keys.length };
}
