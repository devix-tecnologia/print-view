import { normalizePrintSettings } from '@devix-tecnologia/print-view-contract';
import { describe, expect, it } from 'vitest';
import { activeFilter, mergeActiveFilter } from './active-filter.js';

const settings = normalizePrintSettings(
  { status_field: 'status', active_values: 'active,printed' },
  'c'
);

describe('activeFilter', () => {
  it('is status_field _in active_values', () => {
    expect(activeFilter(settings)).toEqual({
      status: { _in: ['active', 'printed'] },
    });
  });

  it('is null without a status field or without values', () => {
    expect(activeFilter(normalizePrintSettings({}, 'c'))).toBeNull();
    expect(
      activeFilter(normalizePrintSettings({ status_field: 'status' }, 'c'))
    ).toBeNull();
  });
});

describe('mergeActiveFilter', () => {
  it('keeps the user filter and joins the active one with _and', () => {
    const user = { holder: { _contains: 'x' } };
    expect(mergeActiveFilter(user, settings, true)).toEqual({
      _and: [user, { status: { _in: ['active', 'printed'] } }],
    });
    expect(mergeActiveFilter(null, settings, true)).toEqual({
      status: { _in: ['active', 'printed'] },
    });
  });

  it('returns only the user filter when off or when the collection has no status', () => {
    const user = { holder: { _contains: 'x' } };
    expect(mergeActiveFilter(user, settings, false)).toBe(user);
    expect(mergeActiveFilter(user, normalizePrintSettings({}, 'c'), true)).toBe(
      user
    );
    expect(
      mergeActiveFilter(null, normalizePrintSettings({}, 'c'), true)
    ).toBeNull();
  });
});
