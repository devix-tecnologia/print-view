![print-view](https://raw.githubusercontent.com/devix-tecnologia/print-view/HEAD/docs/banner.png)

[![npm](https://img.shields.io/npm/v/@devix-tecnologia/print-view)](https://www.npmjs.com/package/@devix-tecnologia/print-view)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/devix-tecnologia/print-view/blob/HEAD/LICENSE)
[![Directus](https://img.shields.io/badge/Directus-11.17.4%2B-6644FF)](https://directus.io)

# 🖨️ Print View — Directus extension

`@devix-tecnologia/print-view`

> A generic **print layout** for any collection: cards with selection, print one
> item, the selected ones or all of them, and a sheet for the print shop (bleed,
> crop marks, copies, A4/A3/custom). Configured per collection in the
> `print_settings` collection this extension provisions.

A layout is a way of seeing **any** collection, so this one is not tied to one:
everything it knows about a collection comes from that collection's row in
`print_settings` or from the collection's own endpoints.

## Install

Directus 11.17.4 or newer (`host: ^11.17.4`). Install the package
(`pnpm add @devix-tecnologia/print-view`), or copy the built bundle — `dist/`
plus `package.json` — into the extensions folder as `extensions/print-view/`. On boot the
hook creates `print_settings`; then:

1. add one row to `print_settings` per collection you want to print (below);
2. grant `read` on `print_settings` to the roles that print;
3. open the collection and pick the **Print** layout (or save a preset with
   `layout: print`).

## Bundle

| entry         | type   | id            | role                                                                                               |
| ------------- | ------ | ------------- | -------------------------------------------------------------------------------------------------- |
| `src/hook/`   | hook   | `print-setup` | provisions `print_settings` on boot — idempotent, never throws, adds fields an older install lacks |
| `src/layout/` | layout | `print`       | cards + selection + actions + options, for any collection with a row in `print_settings`           |
| `src/module/` | module | `print`       | `/admin/print/sheet` — the sheet composed by this extension (strategy b below)                     |

Everything in the extension is in English; the UI is translated (en-US, pt-BR)
with the app's locale through a local `vue-i18n` dictionary
(`src/shared/messages.ts`), never through `directus_translations`.

## `print_settings` — one row per collection

| field                                                       | meaning                                                                                                                                                                                                                    |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection`                                                | the collection (unique)                                                                                                                                                                                                    |
| `item_print_url`                                            | printable page of one item, a template over its fields: `/badge-print/{{code}}`. Empty → the collection's Live Preview URL                                                                                                 |
| `sheet_print_url`                                           | server-side sheet of several items — **strategy (a)**: `/badge-print/sheet?codes={{keys}}&bleed={{bleed}}&copies={{copies}}&paper={{paper}}&mode={{mode}}`. Empty → **strategy (b)**, the sheet composed by this extension |
| `item_fragment_url`                                         | printable fragment (`<article>` + CSS) of one item for the composed sheet. Empty → the composed sheet frames `item_print_url`                                                                                              |
| `key_field`                                                 | feeds `{{key}}`/`{{keys}}`; empty → primary key                                                                                                                                                                            |
| `item_width_mm`, `item_height_mm`, `bleed_mm`, `crop_marks` | geometry of one item (defaults 70 × 100, 3, on)                                                                                                                                                                            |
| `status_field`, `active_values`                             | the "active only" option (`status` / `active,printed`)                                                                                                                                                                     |
| `item_download_url`, `item_download_filename`               | optional download per card (e.g. a vector file): `/badge-print/{{key}}?format=svg` → `badge-{{code}}.svg`                                                                                                                  |
| `card_template`                                             | the card text; empty → the collection's display template                                                                                                                                                                   |
| `max_items`, `copies_max`                                   | ceilings for "print all" (200) and copies (10)                                                                                                                                                                             |

Placeholders: any item field (`{{code}}`, dot paths allowed) plus the
reserved `{{key}}`, `{{keys}}` (comma-joined), `{{bleed}}` (effective mm, `0`
when off), `{{copies}}`, `{{paper}}` (`a4` | `a3` | `<w>x<h>`), `{{mode}}`
(`color` | `bw`, empty in auto), `{{width}}`, `{{height}}`. Every value is
URL-encoded and a placeholder that cannot be resolved **throws** — the card
shows no link instead of a broken one.

### Example row

A `badge` collection whose own endpoint serves one printable page per badge and
a fragment per badge for the composed sheet:

```json
{
  "collection": "badge",
  "item_print_url": "/badge-print/{{code}}",
  "item_fragment_url": "/badge-print/{{code}}?format=fragment&mode={{mode}}",
  "sheet_print_url": null,
  "key_field": "code",
  "item_width_mm": 70,
  "item_height_mm": 100,
  "bleed_mm": 3,
  "crop_marks": true,
  "status_field": "status",
  "active_values": "active,printed",
  "card_image_url": "/badge-print/{{key}}?format=png",
  "item_download_url": "/badge-print/{{key}}?format=svg",
  "item_download_filename": "badge-{{code}}.svg",
  "card_template": "{{code}} — {{holder}}",
  "max_items": 200,
  "copies_max": 10
}
```

Only `collection` is required: with nothing else the cards use the collection's
display template, "print" opens its Live Preview URL, and the sheet is composed
here with 70 × 100 mm cells.

The printable endpoints are the consumer's: any same-origin route (a Directus
endpoint extension, a flow, a reverse-proxied service) that answers HTML.

**Permissions.** The layout reads `print_settings` with the user's session.
Roles that print need `read` on `print_settings` (the hook never creates
permissions — that is each deployment's decision, as in every extension here).
Without it the layout shows the "forbidden" notice; without the collection, the
"not installed" one; without a row, the "unconfigured" one with a link to add it.

## User preferences (`layout_options.print`)

Paper (A4 / A3 / custom), copies, bleed on/off, print mode (browser preference /
colour / black and white), active only, card text. Changing one creates the
user's own preset, as with any Directus layout — that is why URLs and geometry
(admin decisions) live in `print_settings`, not here.

## Actions

- **Print** on a card → `item_print_url` in a new tab (same origin: the session
  cookie authenticates; the collection's policy decides who sees it).
- **Print selected (N)** → the sheet with the selected keys.
- **Print all** → fetches every key of the current filter (capped by
  `max_items`, with a warning when truncated) and opens the sheet in the tab
  opened on the click, so popup blockers do not eat it.

## Contract for other extensions

[`@devix-tecnologia/print-view-contract`](../contract/README.md) (pure
TypeScript, no dependency on this bundle): the collection name, the
`IPrintSettings` type and defaults, `renderUrlTemplate`,
`normalizeSheetOptions`. An extension that wants to provision its own row in
`print_settings` imports it — compile-time coupling only, nothing at runtime.

## The cards

One card per item: the item's image when the collection serves one
(`card_image_url`), else the collection's icon; the card text
(`card_template`, else the collection's display template); and the item's key,
shown in the footer only when the card text does not already print it. Plus
print, download and a link to the item.

The image is lazy and falls back to the icon if it fails, so a URL that 404s for
some items costs nothing. It sits in a box of fixed height: an `img` sized to
its own picture has zero area until it loads, and `loading="lazy"` never fires
for a zero-area box.

### Real art on the cards

A collection that declares `item_fragment_url` can go further: the layout option
**"Draw the real art on each card"** replaces the image with the collection's
printable fragment, scaled down. What the card shows is then the very markup
that will be printed, so choosing what to print stops being an act of faith.

Off by default, and only offered to collections that have a fragment, because it
costs one request per card and a list is paged and filtered often. Each card
fetches its own art when it scrolls into view. Three details worth knowing:

- **The art is the label.** With the art showing, the card text gives way and
  the key moves to the small footer line: the art already names the item, and
  repeating it in large type below was noise.
- **An item with no art says so.** If the collection has no printable art for
  that item — a revoked badge, say, is not served by its endpoint at all — the card
  says it and the print and download actions go away, because a button that
  answers 404 is worse than no button. Only the art counts as that evidence: a
  missing thumbnail says nothing about whether an item prints.
- **The stylesheet travels once.** A fragment carries its own `<style>`; the
  card lifts it out and the document adopts one copy per distinct stylesheet,
  reference-counted, instead of one copy per card.

The fragment keeps its physical size in mm and is only scaled, never enlarged
past 1. The picture area is capped at 200px tall: a 70×100mm label lands
around `0.53`, where its code is still legible, and a row of cards costs a third
less height than it would at full width.

## The sheet of several items: two strategies

**(a) The collection renders it.** With a `sheet_print_url`, the buttons open
that URL and the collection's own endpoint renders the sheet server-side — one
document, zero JavaScript, deterministic.

**(b) This extension composes it.** Without a `sheet_print_url`, the buttons open
`/admin/print/sheet`, which lays the items out with the geometry of
[`@storytype/components/utils/print-geometry`](https://www.npmjs.com/package/@storytype/components)
— the same arithmetic a collection's own endpoint can use, so a cell is never
two different sizes. How each item enters a cell is decided per collection:

| the collection declares                       | the cell is               | why                                                                                                                                                                                                                                                                |
| --------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `item_fragment_url`                           | the fragment **inlined**  | The whole sheet stays ONE document: one `@page`, one print job, and the natural path to a single PDF for the print shop. The fragment is fetched with the viewer's session, so nothing has to pass credentials around. Preferred.                                  |
| only `item_print_url` (or just `preview_url`) | the page in an **iframe** | Asks nothing of the endpoint — any same-origin URL works. Best effort: the item must draw itself at the size asked for (`{{width}}`, `{{height}}`, `{{bleed}}` are given to the URL), its own `@page` is ignored, and printing N frames is at the browser's mercy. |

The fragment contract is small: answer with an `<article>` plus its `<style>`,
no `<html>` document. A collection that renders its own sheet (strategy a)
usually builds exactly that internally already.

⚠️ **An uploaded file is not a page.** Directus serves `/assets/<id>` with
`Content-Security-Policy: default-src 'none'` — deliberately, so uploaded HTML
cannot run scripts or carry styles. An `item_print_url` pointing at an uploaded
HTML file therefore renders **unstyled** in the iframe (the fragment path is
unaffected: it is inlined into the app document, under the app's own policy).
A printable page has to come from an endpoint. Cross-origin URLs need
`CONTENT_SECURITY_POLICY_DIRECTIVES__CHILD_SRC` on top of that.

## Storybook

```bash
pnpm --filter @devix-tecnologia/print-view storybook
```

The components follow the storytype standard: a kebab-case folder per component
under its Atomic Design level, PascalCase files inside, and the props declared
in `X.types.ts` rather than inline in the `.vue`.

```
src/components/
  molecules/print-card/    PrintCard.vue .types.ts .mock.ts .stories.ts .test.ts index.ts
  molecules/layout-actions/ …
  molecules/layout-sidebar/ …
  templates/layout-options/ …
  templates/print-layout/   …
  pages/sheet-page/         …
```

The pure modules stay kebab-case (`sheet-chrome-css.ts`, `sheet-url.ts`, `public-root.ts`)
next to the bundle entry that uses them: the PascalCase rule is for UI
components, and `storytype normalize` wanted to rename these too — it reads
everything beside a component as part of it.

Every component has a `.stories.ts` and a `.mock.ts`. The states that are otherwise
only reachable by configuring a real collection live there: a card with the
collection's icon, with the item's image, with the real art, with the art still
travelling, and one whose item has nothing printable; the layout's five settings
states; a paper too small for the item; and the composed sheet on A4, on A3 with
copies and without bleed.

### A catalogue of printed matter

`src/mocks/printable-mocks.ts` holds five kinds of printed thing, and each one
has a card story, a layout story (the whole grid, with the real art on) and a
sheet story. That is the extension's claim on screen,
because nothing in the code knows any of these shapes — they come from each
collection's row:

| kind            | size                             | on an A4              |
| --------------- | -------------------------------- | --------------------- |
| shelf label     | 50 × 25 mm, landscape, no bleed  | 21 (3 × 7)            |
| business card   | 90 × 50 mm, landscape, 3mm bleed | 4, in a single column |
| inspection seal | 60 × 60 mm, square, 3mm bleed    | 6 (2 × 3)             |
| access badge    | 70 × 100 mm, portrait, 3mm bleed | 4 (2 × 2)             |
| certificate     | 210 × 297 mm                     | none: see below       |

The counts are arithmetic, not captions: the same `computeSheetGrid` that lays
the sheet out produces them.

⚠️ **An item as big as the paper does not gang up.** A 210 × 297 mm certificate
does not fit an A4 sheet, because the paper reserves a 10mm margin, and the sheet
page says so instead of drawing an empty grid. A full-page item is printed one
per page from its own URL. Composing a full-bleed sheet would need a paper margin
in `print_settings`, which does not exist yet.

The `v-*` mocks draw the real Material Symbols glyph from the icon name, with
the font from Google Fonts (`.storybook/preview-head.html`) — offline the name
shows as text instead, which is still readable. The theme variables and the
app's global classes (`type-label`, `type-note`) are provided too, without which
every border, radius and hint collapses.

What the Directus app hands an extension is faked in one place,
`src/mocks/directus-mocks.ts`, which **the tests import too** — a story cannot
drift from what a test asserts. `.storybook/preview.ts` provides the api client
and the stores under the app's own injection keys (`API_INJECT` /
`STORES_INJECT`, from `@directus/constants`), which is what `useApi()`,
`useStores()` and `useCollection()` resolve; plus the global i18n, without which
a local `useScope` throws, and a memory router for `router-link`. The toolbar
switches the locale between en-US and pt-BR, so the second language is checked
by looking rather than by trusting.

The demo collection in the stories is a neutral `badge`: a generic
extension's own Storybook demonstrates the extension, not one consumer.
`src/generic-boundary.test.ts` enforces that the source never branches on a
collection name nor depends on another extension.

## Verification in a real Directus

```bash
pnpm --filter @devix-tecnologia/print-view verify
```

Starts a Directus 11.17.4 (SQLite in tmpfs, port **8096**, or
`DIRECTUS_TEST_PORT`) with the bundle mounted, waits for the hook
to create `print_settings` and seeds: a demo collection `print_demo` (5 active
items, 1 archived, row in `print_settings` without `sheet_print_url`), the
printable art of each item uploaded as a file so the composed sheet runs against
real same-origin URLs, a global preset `layout: print`, a **Supervisor** role
that reads `print_settings` and an **Operator** that does not; both read the
demo items and their art (`directus_files`), so the cards and the sheet show it. The seed proves
the schema, the 200/403 and that every item's art is served; the browser proves
the cards, the selection, the sheet and the notices (`scripts/seed.ts` prints
the checklist, the sheet URL and the credentials).

```bash
pnpm --filter @devix-tecnologia/print-view verify:env-down
```

## Print mode and colour tokens

The composed sheet is `PrintSheetGrid` from
[`@storytype/components`](https://www.npmjs.com/package/@storytype/components)
(0.7.0 or newer), and the colour / black-and-white switch is its
`usePrintMode`. The choice is kept per browser (`localStorage`, key
`storytype-print-mode`) and can be forced per sheet with `?mode=color|bw`. In
black and white the sheet carries the class `storytype-print-bw`, which turns
three CSS variables grey:

| variable                  | colour (this extension) | black and white |
| ------------------------- | ----------------------- | --------------- |
| `--storytype-print-ink`   | `#071d35`               | `#111111`       |
| `--storytype-print-ink-2` | 92% ink                 | `#1b1b1b`       |
| `--storytype-print-muted` | `#4a5c70`               | `#555555`       |

The extension sets its colours on `.print-sheet-page`; `-ink-2` is derived
from `-ink` there and inside the sheet. A fragment inlined in the sheet
(`item_fragment_url`) that paints with these variables follows the mode with no
code of its own; one with fixed colours prints as it is.
