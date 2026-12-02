import { normalizePrintSettings } from '@devix-tecnologia/print-view-contract';
import { templateShowsField } from '../../../layout/fields-to-fetch.js';
import type { Item, ItemDownload } from '../../../layout/sheet-url.js';
import { printableKind } from '../../../mocks/printable-mocks.js';

export interface LayoutPropsOptions {
  /** Draw each card with the collection's printable fragment. */
  realArt?: boolean;
  /** How many items of the kind to list. */
  count?: number;
}

/**
 * The props of the layout for one printable kind, wired the way the real
 * `setup` wires them — including the rule that the footer only repeats the key
 * when the card text does not already print it, which lands differently per
 * kind: a label's text is `{{name}}`, so its `sku` shows; a badge's text
 * already carries its `code`, so it does not.
 */
export function layoutPropsFor(
  kindId: string,
  options: LayoutPropsOptions = {}
) {
  const kind = printableKind(kindId);
  const settings = kind.settings;
  const keyField = settings.key_field ?? 'id';
  const items = kind.items.slice(0, options.count ?? kind.items.length);
  const keyOf = (item: Item) => item[keyField];

  return {
    settingsState: { status: 'ready' as const, id: 9, settings },
    settingsEditUrl: '/content/print_settings/9',
    collection: kind.id,
    collectionIcon: 'print',
    primaryKey: 'id',
    cardTemplate: settings.card_template,
    items,
    loading: false,
    error: null as unknown,
    selection: [items[1]?.id].filter(Boolean) as (string | number)[],
    showSelect: 'multiple' as const,
    page: 1,
    totalPages: 1,
    itemCount: items.length,
    keyOf,
    printUrlOf: (item: Item) => `/print/${kind.id}/${keyOf(item)}`,
    downloadOf: (): ItemDownload | null => null,
    isActive: (item: Item) =>
      settings.status_field ? item[settings.status_field] !== 'revoked' : null,
    statusOf: (item: Item) =>
      settings.status_field ? String(item[settings.status_field] ?? '') : null,
    imageOf: () => null,
    artUrlOf: (item: Item) =>
      options.realArt === true
        ? `/print/${kind.id}/${keyOf(item)}?format=fragment`
        : null,
    artWidthMm: settings.item_width_mm,
    artHeightMm: settings.item_height_mm,
    fetchArt: async (url: string) => {
      const key = url.split('?')[0]!.split('/').pop();
      const item = items.find((candidate) => String(keyOf(candidate)) === key);
      return item ? kind.fragmentOf(item) : '';
    },
    showKeyInFooter: !templateShowsField(settings.card_template, keyField),
    toggleSelection: () => {},
    goToPage: () => {},
  };
}

/** A collection with no printable URL at all: the layout still lists it. */
export const bareSettingsStateMock = {
  status: 'ready' as const,
  id: 10,
  settings: normalizePrintSettings({}, 'badge'),
};

export const layoutItemsMock = printableKind('badge').items;
export const layoutSettingsStateMock = {
  status: 'ready' as const,
  id: 9,
  settings: printableKind('badge').settings,
};

export function generateMockData() {
  return {
    props: layoutPropsFor('badge', { count: 4 }),
    models: {},
    emits: {},
  };
}
