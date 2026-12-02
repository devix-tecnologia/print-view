import {
  activeValuesOf,
  type IPrintSettings,
} from '@devix-tecnologia/print-view-contract';
import type { Filter } from '@directus/types';

/** `status_field _in active_values`, or null when the collection has no notion of "active". */
export function activeFilter(settings: IPrintSettings): Filter | null {
  const values = activeValuesOf(settings);
  if (!settings.status_field || values.length === 0) return null;
  return { [settings.status_field]: { _in: values } } as Filter;
}

/**
 * The user's filter (Directus filter bar) keeps working; the active one joins
 * it with `_and` so neither swallows the other.
 */
export function mergeActiveFilter(
  userFilter: Filter | null,
  settings: IPrintSettings,
  activeOnly: boolean
): Filter | null {
  const active = activeOnly ? activeFilter(settings) : null;
  if (!active) return userFilter;
  if (!userFilter) return active;
  return { _and: [userFilter, active] };
}
