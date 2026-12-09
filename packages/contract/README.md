![print-view](https://raw.githubusercontent.com/devix-tecnologia/print-view/HEAD/docs/banner.png)

[![npm](https://img.shields.io/npm/v/@devix-tecnologia/print-view-contract)](https://www.npmjs.com/package/@devix-tecnologia/print-view-contract)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/devix-tecnologia/print-view/blob/HEAD/LICENSE)

# Print View contract — a TypeScript library, not a Directus extension

The rules of [Print View](https://github.com/devix-tecnologia/print-view/tree/HEAD/packages/directus-extension),
the print layout for Directus, as plain TypeScript: the shape of a
`print_settings` row, its defaults, and how its URL templates turn into URLs.
No dependencies, not even on Directus, so it runs wherever the URLs or the
settings have to match the layout's: a Directus endpoint, a separate Node
service, a seed script, a front-end.

This package does not install anything in Directus. To print from Directus,
install the extension,
[`@devix-tecnologia/print-view`](https://www.npmjs.com/package/@devix-tecnologia/print-view);
it already carries these rules inside.

## When you need it

- **Your collection serves its own printable page or sheet.** The layout calls
  your endpoint with the URL it builds from `print_settings`. With this package
  you know the exact form of each value it sends, and your tests can build the
  same URLs.
- **You provision `print_settings` from code** — a seed, a migration, an
  extension's boot. The row is typed, and the defaults are the ones the layout
  applies.
- **You build print links outside the layout** — an e-mail, a report, a
  button elsewhere — and they must be the URLs the layout would open.

## Install

```bash
pnpm add @devix-tecnologia/print-view-contract
```

## Example

A `badge` collection with its own sheet endpoint. The admin wrote the row; the
code reads it, builds the URL of one badge and the URL of a sheet, as the
layout does.

```ts
import {
  modeParam,
  normalizePrintSettings,
  normalizeSheetOptions,
  paperParam,
  renderUrlTemplate,
} from '@devix-tecnologia/print-view-contract';

const settings = normalizePrintSettings(
  {
    item_print_url: '/badge-print/{{code}}',
    sheet_print_url:
      '/badge-print/sheet?codes={{keys}}&bleed={{bleed}}&copies={{copies}}&paper={{paper}}&mode={{mode}}',
    key_field: 'code',
  },
  'badge'
);

renderUrlTemplate(settings.item_print_url!, { item: { code: 'bd 1234' } });
// → '/badge-print/bd%201234'

const options = normalizeSheetOptions({ paper: 'a3', copies: 2, mode: 'bw' });

renderUrlTemplate(settings.sheet_print_url!, {
  item: {},
  keys: ['bd-1234', 'bd-1235'],
  bleed: options.bleed ? settings.bleed_mm : 0,
  copies: options.copies,
  paper: paperParam(options),
  mode: modeParam(options),
});
// → '/badge-print/sheet?codes=bd-1234%2Cbd-1235&bleed=3&copies=2&paper=a3&mode=bw'
```

## Placeholders

A template reads any field of the item (`{{code}}`, dot paths such as
`{{owner.name}}`) and these reserved names, which come from the print, not from
the item:

| placeholder               | value                                              | when the context lacks it |
| ------------------------- | -------------------------------------------------- | ------------------------- |
| `{{key}}`                 | the item's key (`key_field`, else the primary key) | throws                    |
| `{{keys}}`                | several keys, comma-joined                         | throws                    |
| `{{bleed}}`               | bleed in mm, `0` when off                          | `0`                       |
| `{{copies}}`              | copies of each item                                | `1`                       |
| `{{paper}}`               | `a4`, `a3` or `<width>x<height>` in mm             | `a4`                      |
| `{{mode}}`                | `color`, `bw`, or empty for the browser's choice   | empty                     |
| `{{width}}`, `{{height}}` | the item's art in mm                               | throws                    |

Every value is URL-encoded. A placeholder that cannot be resolved throws
instead of leaving `{{…}}` in the URL: a broken link is caught where it is
built, not at the printer.

## API

| export                                      | what it is for                                                                                           |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `PRINT_SETTINGS_COLLECTION`                 | the collection name, `'print_settings'`                                                                  |
| `PRINT_LAYOUT_ID`                           | the layout id, `'print'`, for a preset that opens a collection in it                                     |
| `IPrintSettings`                            | one row: one collection's print settings                                                                 |
| `PRINT_SETTINGS_DEFAULTS`                   | the value of each field when the row leaves it empty                                                     |
| `normalizePrintSettings(raw, collection)`   | a row as Directus returns it (nulls, blanks, bad numbers) into a complete `IPrintSettings`; never throws |
| `activeValuesOf(settings)`                  | `active_values` (`'active, printed'`) as a list                                                          |
| `renderUrlTemplate(template, context)`      | a template into a URL, with the rules above                                                              |
| `IUrlTemplateContext`                       | the context: the item and the reserved values                                                            |
| `fieldsFromTemplate(template)`              | the item fields a template reads, to fetch only those                                                    |
| `ISheetOptions`, `SHEET_OPTIONS_DEFAULTS`   | what the user chooses for a sheet: paper, copies, bleed, mode                                            |
| `normalizeSheetOptions(raw, copiesMax?)`    | those choices, as stored in a preset, into complete options; never throws                                |
| `paperParam(options)`, `modeParam(options)` | the `{{paper}}` and `{{mode}}` values of those options                                                   |
| `PaperOption`, `PrintMode`                  | the option types: `a4 \| a3 \| custom` and `auto \| color \| bw`                                         |

What each `print_settings` field means is in the
[extension's README](https://github.com/devix-tecnologia/print-view/tree/HEAD/packages/directus-extension#print_settings--one-row-per-collection).

## License

[MIT](https://github.com/devix-tecnologia/print-view/blob/HEAD/LICENSE) © Devix Tecnologia Ltda
