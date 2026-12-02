/** The user's sheet preferences — `layout_options.print` of the preset. */
export type PaperOption = 'a4' | 'a3' | 'custom';
export type PrintMode = 'auto' | 'color' | 'bw';

export interface ISheetOptions {
  paper: PaperOption;
  /** Only read when `paper === 'custom'`. */
  paperWidthMm: number;
  paperHeightMm: number;
  copies: number;
  /** Bleed on (guillotine) or off (contour die cut). */
  bleed: boolean;
  mode: PrintMode;
  /** Only items whose `status_field` is in `active_values`. */
  activeOnly: boolean;
  /** The user's card text; null → `print_settings.card_template` → the collection's display template. */
  cardTemplate: string | null;
  /**
   * Draw each card with the collection's real printable fragment instead of an
   * image. Off by default: it costs one request per card, and only a collection
   * that declares `item_fragment_url` can do it at all.
   */
  realArt: boolean;
}

export const SHEET_OPTIONS_DEFAULTS: ISheetOptions = {
  paper: 'a4',
  paperWidthMm: 210,
  paperHeightMm: 297,
  copies: 1,
  bleed: true,
  mode: 'auto',
  activeOnly: true,
  cardTemplate: null,
  realArt: false,
};

const PAPERS: readonly PaperOption[] = ['a4', 'a3', 'custom'];
const MODES: readonly PrintMode[] = ['auto', 'color', 'bw'];

function positive(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

/** `layout_options` may be null (new collection), from an older version or hand-edited. */
export function normalizeSheetOptions(
  raw: unknown,
  copiesMax = 10
): ISheetOptions {
  const o = (raw ?? {}) as Partial<Record<keyof ISheetOptions, unknown>>;
  const d = SHEET_OPTIONS_DEFAULTS;
  const copies =
    typeof o.copies === 'number' && Number.isFinite(o.copies) && o.copies >= 1
      ? Math.min(Math.floor(o.copies), Math.max(1, copiesMax))
      : d.copies;
  return {
    paper: PAPERS.includes(o.paper as PaperOption)
      ? (o.paper as PaperOption)
      : d.paper,
    paperWidthMm: positive(o.paperWidthMm, d.paperWidthMm),
    paperHeightMm: positive(o.paperHeightMm, d.paperHeightMm),
    copies,
    bleed: typeof o.bleed === 'boolean' ? o.bleed : d.bleed,
    mode: MODES.includes(o.mode as PrintMode) ? (o.mode as PrintMode) : d.mode,
    activeOnly: typeof o.activeOnly === 'boolean' ? o.activeOnly : d.activeOnly,
    cardTemplate:
      typeof o.cardTemplate === 'string' && o.cardTemplate.trim() !== ''
        ? o.cardTemplate
        : null,
    realArt: typeof o.realArt === 'boolean' ? o.realArt : d.realArt,
  };
}

/** `{{paper}}`: the name, or `<w>x<h>` for a custom paper. */
export function paperParam(options: ISheetOptions): string {
  return options.paper === 'custom'
    ? `${options.paperWidthMm}x${options.paperHeightMm}`
    : options.paper;
}

/** `{{mode}}`: empty in auto — the page follows the browser's saved preference. */
export function modeParam(options: ISheetOptions): '' | 'color' | 'bw' {
  return options.mode === 'auto' ? '' : options.mode;
}
