import {
  type IPrintSettings,
  normalizePrintSettings,
  PRINT_SETTINGS_COLLECTION,
} from '@devix-tecnologia/print-view-contract';
import type { ApiLike } from './fetch-all-keys.js';

export type PrintSettingsState =
  | { status: 'loading' }
  | { status: 'ready'; id: number | string; settings: IPrintSettings }
  | { status: 'unconfigured' }
  | { status: 'not-installed' }
  | { status: 'forbidden' }
  | { status: 'error'; message: string };

/** The slice of the app's `useCollectionsStore()` this module uses. */
export interface CollectionsStoreLike {
  getCollection(collection: string): unknown | null;
}

/**
 * The row of `print_settings` for the collection.
 *
 * Telling "not installed" from "forbidden" is not fully possible: Directus
 * answers 403 for a collection that does not exist AND for one the role cannot
 * read, and `/collections` omits both. The app's collections store settles it
 * for an administrator (who sees every collection), but for a role without
 * read permission the two look identical — which is why the `not-installed`
 * message names both causes, permission first: in a real deployment a missing
 * permission is far likelier than a hook that never ran.
 */
export async function loadPrintSettings(
  api: ApiLike,
  collectionsStore: CollectionsStoreLike,
  collection: string
): Promise<PrintSettingsState> {
  if (!collectionsStore.getCollection(PRINT_SETTINGS_COLLECTION))
    return { status: 'not-installed' };
  try {
    const response = (
      await api.get(`/items/${PRINT_SETTINGS_COLLECTION}`, {
        params: { filter: { collection: { _eq: collection } }, limit: 1 },
      })
    ).data as { data?: Array<Record<string, unknown>> };
    const row = response.data?.[0];
    if (!row) return { status: 'unconfigured' };
    return {
      status: 'ready',
      id: row.id as number | string,
      settings: normalizePrintSettings(row, collection),
    };
  } catch (error) {
    const status = (error as { response?: { status?: number } })?.response
      ?.status;
    if (status === 403) return { status: 'forbidden' };
    return {
      status: 'error',
      message: error instanceof Error ? error.message : String(error),
    };
  }
}
