/**
 * `{{name}}` placeholders in the URL templates of `print_settings`. Any item
 * field (dot paths allowed) plus the reserved ones below, which come from the
 * print context rather than from the item.
 */
export interface IUrlTemplateContext {
  item: Record<string, unknown>;
  /** `{{key}}` — the item's key (`key_field`, default primary key). */
  key?: string | number;
  /** `{{keys}}` — several keys, joined by comma before encoding. */
  keys?: readonly (string | number)[];
  /** `{{bleed}}` — effective bleed in mm; `0` when off. */
  bleed?: number;
  /** `{{copies}}` — copies of each item. */
  copies?: number;
  /** `{{paper}}` — `a4` | `a3` | `<w>x<h>`. */
  paper?: string;
  /** `{{mode}}` — `color` | `bw`; empty in auto. */
  mode?: string;
  /** `{{width}}` / `{{height}}` — the item's art in mm. */
  width?: number;
  height?: number;
}

const RESERVED = [
  'key',
  'keys',
  'bleed',
  'copies',
  'paper',
  'mode',
  'width',
  'height',
] as const;
type Reserved = (typeof RESERVED)[number];

const PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g;

function isReserved(name: string): name is Reserved {
  return (RESERVED as readonly string[]).includes(name);
}

/** The item fields a template reads — what the layout must fetch. Reserved names excluded. */
export function fieldsFromTemplate(
  template: string | null | undefined
): string[] {
  if (!template) return [];
  const fields = new Set<string>();
  for (const [, name = ''] of template.matchAll(PLACEHOLDER)) {
    if (name && !isReserved(name) && !name.startsWith('$')) fields.add(name);
  }
  return [...fields];
}

function reservedValue(
  name: Reserved,
  ctx: IUrlTemplateContext
): string | undefined {
  switch (name) {
    case 'key':
      return ctx.key === undefined ? undefined : String(ctx.key);
    case 'keys':
      return ctx.keys === undefined
        ? undefined
        : ctx.keys.map(String).join(',');
    case 'bleed':
      return String(ctx.bleed ?? 0);
    case 'copies':
      return String(ctx.copies ?? 1);
    case 'paper':
      return ctx.paper ?? 'a4';
    case 'mode':
      return ctx.mode ?? '';
    case 'width':
      return ctx.width === undefined ? undefined : String(ctx.width);
    case 'height':
      return ctx.height === undefined ? undefined : String(ctx.height);
  }
}

function itemValue(
  path: string,
  item: Record<string, unknown>
): { found: boolean; value: unknown } {
  let current: unknown = item;
  for (const part of path.split('.')) {
    if (
      current === null ||
      typeof current !== 'object' ||
      !(part in (current as object))
    )
      return { found: false, value: undefined };
    current = (current as Record<string, unknown>)[part];
  }
  return { found: true, value: current };
}

/**
 * Renders the template, URL-encoding every value, and **throws** when a
 * placeholder cannot be resolved — a leftover `{{` would go to the printer in
 * silence.
 */
export function renderUrlTemplate(
  template: string,
  ctx: IUrlTemplateContext
): string {
  const rendered = template.replace(PLACEHOLDER, (_whole, rawName: string) => {
    const name = rawName.trim();
    if (isReserved(name)) {
      const value = reservedValue(name, ctx);
      if (value === undefined)
        throw new Error(
          `URL template: "{{${name}}}" has no value in this context.`
        );
      return encodeURIComponent(value);
    }
    if (name.startsWith('$'))
      throw new Error(`URL template: "{{${name}}}" is not supported in URLs.`);
    const { found, value } = itemValue(name, ctx.item);
    if (!found) throw new Error(`URL template: item has no field "${name}".`);
    return encodeURIComponent(
      value === null || value === undefined ? '' : String(value)
    );
  });
  if (rendered.includes('{{'))
    throw new Error('URL template: unresolved placeholder left in the URL.');
  return rendered;
}
