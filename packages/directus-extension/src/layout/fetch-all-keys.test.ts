import { describe, expect, it, vi } from 'vitest';
import { fetchAllKeys } from './fetch-all-keys.js';

describe('fetchAllKeys — every key of the current filter, capped by max_items', () => {
  it('asks only for the key field with the filter and search, and reports no truncation', async () => {
    const get = vi.fn().mockResolvedValue({
      data: {
        data: [{ code: 'bd-1234' }, { code: 'bd-1235' }],
        meta: { filter_count: 2 },
      },
    });
    const result = await fetchAllKeys(
      { get },
      'badge',
      'code',
      { filter: { a: { _eq: 1 } }, search: 'rp' },
      200
    );

    expect(get).toHaveBeenCalledWith('/items/badge', {
      params: {
        fields: ['code'],
        filter: { a: { _eq: 1 } },
        search: 'rp',
        limit: 200,
        meta: 'filter_count',
        sort: ['code'],
      },
    });
    expect(result).toEqual({
      keys: ['bd-1234', 'bd-1235'],
      total: 2,
      truncated: false,
    });
  });

  it('flags truncation when the filter matches more than max_items', async () => {
    const get = vi.fn().mockResolvedValue({
      data: { data: [{ id: 1 }], meta: { filter_count: 5 } },
    });
    const result = await fetchAllKeys(
      { get },
      'c',
      'id',
      { filter: null, search: null },
      1
    );
    expect(result).toEqual({ keys: [1], total: 5, truncated: true });
    // null filter/search are not sent
    expect(get.mock.calls[0]![1].params).not.toHaveProperty('search');
    expect(get.mock.calls[0]![1].params).not.toHaveProperty('filter');
  });
});
