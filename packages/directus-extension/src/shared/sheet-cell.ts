import {
  type IPrintSettings,
  renderUrlTemplate,
} from '@devix-tecnologia/print-view-contract';
import { resolveUrl } from '../layout/public-root.js';
import type { Item } from '../module/sheet-items.js';

/**
 * How one item's printable art is obtained — used by the composed sheet for
 * each cell, and by the list's cards in real-art mode.
 *
 * How one item enters the composed sheet — the hybrid decided for §6 of the
 * plan (D7):
 *
 * - `fragment`: the collection exposes a printable fragment (`<article>` +
 *   CSS, no document). It is fetched with the user's session and inlined, so
 *   the whole sheet is ONE document: deterministic `@page`, one print job, and
 *   the natural path to a single PDF for the print shop later.
 * - `frame`: no fragment, so the item's own page goes in an `<iframe>`. Works
 *   with any same-origin URL, `preview_url` included, and asks nothing of the
 *   endpoint — but the item must draw itself at the size asked for, and its
 *   own `@page` is ignored (the parent's wins).
 * - `none`: nothing printable is configured, or the template cannot be filled.
 */
export type CellSource =
  | { kind: 'fragment'; url: string }
  | { kind: 'frame'; url: string }
  | { kind: 'none' };

export function cellSource(
  root: string,
  settings: IPrintSettings,
  item: Item,
  primaryKey: string,
  mode: string,
  previewUrl: string | null = null
): CellSource {
  const context = {
    item,
    key: item[settings.key_field ?? primaryKey] as string | number,
    width: settings.item_width_mm,
    height: settings.item_height_mm,
    bleed: settings.bleed_mm,
    mode,
  };
  const render = (template: string): string | null => {
    try {
      return resolveUrl(root, renderUrlTemplate(template, context));
    } catch {
      // A template the item cannot fill is a configuration problem: an empty
      // cell shows it, a broken URL would print blank.
      return null;
    }
  };

  if (settings.item_fragment_url) {
    const url = render(settings.item_fragment_url);
    if (url) return { kind: 'fragment', url };
    return { kind: 'none' };
  }

  const template = settings.item_print_url ?? previewUrl;
  if (!template) return { kind: 'none' };
  const url = render(template);
  return url ? { kind: 'frame', url } : { kind: 'none' };
}
