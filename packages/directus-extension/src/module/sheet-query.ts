import type { PrintMode } from '@devix-tecnologia/print-view-contract';
import {
  type PaperSize,
  resolvePaper,
} from '@storytype/components/utils/print-geometry';

/** What `/admin/print/sheet` needs, read from the URL the layout builds. */
export interface SheetQuery {
  collection: string;
  /** In the order the layout selected them; the sheet prints in this order. */
  keys: string[];
  paper: PaperSize;
  /** `a4` | `a3` | `<w>x<h>` — what `{{paper}}` was, for the meta line. */
  paperLabel: string;
  copies: number;
  /** Effective bleed in mm; `0` when the user turned it off. */
  bleedMm: number;
  /** `''` in auto — the page follows the browser's saved preference. */
  mode: '' | Exclude<PrintMode, 'auto'>;
}

export type ParsedSheetQuery =
  | { status: 'ok'; query: SheetQuery }
  | { status: 'invalid'; reason: 'no-collection' | 'no-keys' | 'bad-paper' };

/** vue-router hands a repeated query param as an array. */
function first(value: unknown): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === 'string' ? raw.trim() : '';
}

function integer(value: unknown, fallback: number, min: number): number {
  const n = Number.parseFloat(first(value));
  return Number.isFinite(n) && Math.floor(n) >= min ? Math.floor(n) : fallback;
}

function nonNegative(value: unknown): number {
  const n = Number.parseFloat(first(value));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function parseSheetQuery(
  raw: Record<string, unknown>
): ParsedSheetQuery {
  const collection = first(raw.collection);
  if (!collection) return { status: 'invalid', reason: 'no-collection' };

  const keys = first(raw.keys)
    .split(',')
    .map((key) => key.trim())
    .filter((key) => key !== '');
  if (keys.length === 0) return { status: 'invalid', reason: 'no-keys' };

  const paperLabel = first(raw.paper) || 'a4';
  const paper = resolvePaper(paperLabel);
  if (!paper) return { status: 'invalid', reason: 'bad-paper' };

  const mode = first(raw.mode);
  return {
    status: 'ok',
    query: {
      collection,
      keys,
      paper,
      paperLabel,
      copies: integer(raw.copies, 1, 1),
      bleedMm: nonNegative(raw.bleed),
      mode: mode === 'bw' || mode === 'color' ? mode : '',
    },
  };
}
