import type { Item } from '../../../layout/sheet-url.js';
import { printableKind } from '../../../mocks/printable-mocks.js';

/** The badge is the default example; the other kinds come from the catalogue. */
const BADGE = printableKind('badge');

export const cardItemMock: Item = BADGE.items[0]!;
export const cardSettingsMock = BADGE.settings;
export const cardFragmentMock = BADGE.fragmentOf(cardItemMock);

/**
 * The props of a card for one printable kind. Used by a story per kind, so the
 * set demonstrates what the extension is: portrait, landscape, square and a
 * whole page, all in the same component.
 */
export function cardPropsFor(kindId: string, index = 0) {
  const kind = printableKind(kindId);
  const item = kind.items[index] ?? kind.items[0]!;
  const keyField = kind.settings.key_field ?? 'id';
  const key = String(item[keyField]);

  return {
    item,
    collection: kind.id,
    icon: 'print',
    template: kind.settings.card_template,
    itemLink: `/content/${kind.id}/${item.id}`,
    keyLabel: key,
    statusText: item.status ? String(item.status) : null,
    active: true,
    selected: false,
    selectable: true,
    imageUrl: null as string | null,
    artUrl: `/print/${kind.id}/${key}?format=fragment`,
    artWidthMm: kind.settings.item_width_mm,
    artHeightMm: kind.settings.item_height_mm,
    fetchArt: async () => kind.fragmentOf(item),
    showKey: true,
    printUrl: `/print/${kind.id}/${key}`,
    download: null as { href: string; filename: string } | null,
    toggle: () => {},
  };
}

export function generateMockData() {
  return {
    props: {
      ...cardPropsFor('badge'),
      // the default story shows the ladder from the collection's icon upwards
      artUrl: null as string | null,
      showKey: false,
      download: {
        href: '/print/badge/bd-1234?format=svg',
        filename: 'bd-1234.svg',
      },
    },
    models: {},
    emits: {},
  };
}
