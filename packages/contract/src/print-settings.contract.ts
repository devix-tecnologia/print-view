/**
 * One row per collection in `print_settings`: what the `print` layout needs to
 * print items of that collection. Shared with the extensions that provision
 * their own row — compile-time coupling only.
 */
export const PRINT_SETTINGS_COLLECTION = 'print_settings';

/** Id of the layout entry — what a preset's `layout` points at. */
export const PRINT_LAYOUT_ID = 'print';

export interface IPrintSettings {
  /** The collection this row configures. */
  collection: string;
  /** Printable URL of one item (template over the item's fields). Empty → the collection's `preview_url`. */
  item_print_url: string | null;
  /**
   * Server-side sheet of several items (template with `{{keys}}`, `{{bleed}}`,
   * `{{copies}}`, `{{paper}}`, `{{mode}}`). Empty → the extension composes the
   * sheet itself at `/admin/print/sheet`.
   */
  sheet_print_url: string | null;
  /**
   * Printable fragment of one item (HTML `<article>` + CSS, no document) for the
   * composed sheet. Empty → the composed sheet embeds `item_print_url` in an iframe.
   */
  item_fragment_url: string | null;
  /** Field that feeds `{{key}}`/`{{keys}}`. Empty → the primary key. */
  key_field: string | null;
  item_width_mm: number;
  item_height_mm: number;
  bleed_mm: number;
  crop_marks: boolean;
  /** Field and csv of values that mean "in circulation" — the "active only" option. */
  status_field: string | null;
  active_values: string | null;
  /** Optional per-card download (e.g. the vector QR) and its file name. */
  item_download_url: string | null;
  item_download_filename: string | null;
  /** Card text. Empty → the collection's `display_template`. */
  card_template: string | null;
  /**
   * Image of the item for its card in the list, so the card shows the item
   * instead of the collection's icon. Any image the collection can serve.
   */
  card_image_url: string | null;
  /** Ceiling for "print all" and for copies. */
  max_items: number;
  copies_max: number;
}

export const PRINT_SETTINGS_DEFAULTS: Omit<IPrintSettings, 'collection'> = {
  item_print_url: null,
  sheet_print_url: null,
  item_fragment_url: null,
  key_field: null,
  item_width_mm: 70,
  item_height_mm: 100,
  bleed_mm: 3,
  crop_marks: true,
  status_field: null,
  active_values: null,
  item_download_url: null,
  item_download_filename: null,
  card_template: null,
  card_image_url: null,
  max_items: 200,
  copies_max: 10,
};

type Raw = Partial<Record<keyof IPrintSettings, unknown>>;

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null;
}

function positive(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number.NaN;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function nonNegative(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number.NaN;
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function integer(value: unknown, fallback: number): number {
  const n = positive(value, fallback);
  return Math.floor(n) >= 1 ? Math.floor(n) : fallback;
}

/** Every field falls back to its default when missing or invalid; `collection` is the caller's. */
export function normalizePrintSettings(
  raw: unknown,
  collection: string
): IPrintSettings {
  const r = (raw ?? {}) as Raw;
  const d = PRINT_SETTINGS_DEFAULTS;
  return {
    collection,
    item_print_url: text(r.item_print_url),
    sheet_print_url: text(r.sheet_print_url),
    item_fragment_url: text(r.item_fragment_url),
    key_field: text(r.key_field),
    item_width_mm: positive(r.item_width_mm, d.item_width_mm),
    item_height_mm: positive(r.item_height_mm, d.item_height_mm),
    bleed_mm: nonNegative(r.bleed_mm, d.bleed_mm),
    crop_marks: typeof r.crop_marks === 'boolean' ? r.crop_marks : d.crop_marks,
    status_field: text(r.status_field),
    active_values: text(r.active_values),
    item_download_url: text(r.item_download_url),
    item_download_filename: text(r.item_download_filename),
    card_template: text(r.card_template),
    card_image_url: text(r.card_image_url),
    max_items: integer(r.max_items, d.max_items),
    copies_max: integer(r.copies_max, d.copies_max),
  };
}

/** `'active, printed'` → `['active', 'printed']`. */
export function activeValuesOf(
  settings: Pick<IPrintSettings, 'active_values'>
): string[] {
  return (settings.active_values ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter((v) => v !== '');
}
