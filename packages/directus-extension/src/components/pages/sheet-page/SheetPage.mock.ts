import { printableKind } from '../../../mocks/printable-mocks.js';

/** The query the Print layout puts in the address when it opens the sheet. */
export function sheetQueryFor(
  kindId: string,
  overrides: Record<string, string> = {}
): Record<string, unknown> {
  const kind = printableKind(kindId);
  const keyField = kind.settings.key_field ?? 'id';
  return {
    collection: kind.id,
    keys: kind.items.map((item) => String(item[keyField])).join(','),
    paper: 'a4',
    copies: '1',
    bleed: String(kind.settings.bleed_mm),
    mode: '',
    ...overrides,
  };
}

export function generateMockData() {
  return { props: { query: sheetQueryFor('badge') }, models: {}, emits: {} };
}
