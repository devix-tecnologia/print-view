import {
  type IPrintSettings,
  type ISheetOptions,
  type IUrlTemplateContext,
  modeParam,
  paperParam,
  renderUrlTemplate,
} from '@devix-tecnologia/print-view-contract';
import { resolveUrl } from './public-root.js';

export type Item = Record<string, unknown>;
export type ItemKey = string | number;

/** Route of the composed sheet (module `print`, `hidden`), under `/admin`. */
export const SHEET_ROUTE = '/admin/print/sheet';

export function itemKey(
  item: Item,
  primaryKey: string,
  settings: IPrintSettings
): ItemKey {
  const value = item[settings.key_field ?? primaryKey];
  return typeof value === 'number' ? value : String(value ?? '');
}

function tryRender(
  root: string,
  template: string,
  ctx: IUrlTemplateContext
): string | null {
  try {
    return resolveUrl(root, renderUrlTemplate(template, ctx));
  } catch {
    // A template the item cannot fill is a configuration problem; a broken
    // link would hide it, no link shows it.
    return null;
  }
}

function itemContext(
  item: Item,
  primaryKey: string,
  settings: IPrintSettings
): IUrlTemplateContext {
  return {
    item,
    key: itemKey(item, primaryKey, settings),
    width: settings.item_width_mm,
    height: settings.item_height_mm,
    bleed: settings.bleed_mm,
  };
}

/** `item_print_url`, else the collection's `preview_url`, else nothing to print. */
export function buildItemPrintUrl(
  root: string,
  settings: IPrintSettings,
  item: Item,
  primaryKey: string,
  previewUrl: string | null
): string | null {
  const template = settings.item_print_url ?? previewUrl;
  if (!template) return null;
  return tryRender(root, template, itemContext(item, primaryKey, settings));
}

export interface ItemDownload {
  href: string;
  filename: string;
}

export function buildItemDownload(
  root: string,
  settings: IPrintSettings,
  item: Item,
  primaryKey: string
): ItemDownload | null {
  if (!settings.item_download_url) return null;
  const ctx = itemContext(item, primaryKey, settings);
  const href = tryRender(root, settings.item_download_url, ctx);
  if (!href) return null;
  let filename = String(ctx.key);
  if (settings.item_download_filename) {
    try {
      filename = renderUrlTemplate(
        settings.item_download_filename,
        ctx
      ).replace(/%20/g, ' ');
    } catch {
      filename = String(ctx.key);
    }
  }
  return { href, filename };
}

/** The image of the item for its card, or null when the collection has none. */
export function buildCardImage(
  root: string,
  settings: IPrintSettings,
  item: Item,
  primaryKey: string
): string | null {
  if (!settings.card_image_url) return null;
  return tryRender(
    root,
    settings.card_image_url,
    itemContext(item, primaryKey, settings)
  );
}

/**
 * The sheet of several items: the collection's own `sheet_print_url`
 * (strategy a) or, without one, the composed sheet of this extension
 * (strategy b). `null` without keys — the button disables instead of opening
 * a page that would answer 400.
 */
export function buildSheetUrl(
  root: string,
  settings: IPrintSettings,
  keys: readonly ItemKey[],
  options: ISheetOptions
): string | null {
  if (keys.length === 0) return null;
  const bleed = options.bleed ? settings.bleed_mm : 0;
  const paper = paperParam(options);
  const mode = modeParam(options);
  if (settings.sheet_print_url) {
    return tryRender(root, settings.sheet_print_url, {
      item: {},
      keys,
      bleed,
      copies: options.copies,
      paper,
      mode,
      width: settings.item_width_mm,
      height: settings.item_height_mm,
    });
  }
  const query = new URLSearchParams({
    collection: settings.collection,
    keys: keys.map(String).join(','),
    paper,
    copies: String(options.copies),
    bleed: String(bleed),
    mode,
  });
  return `${root}${SHEET_ROUTE}?${query.toString()}`;
}
