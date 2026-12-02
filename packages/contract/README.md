![print-view](https://raw.githubusercontent.com/devix-tecnologia/print-view/HEAD/docs/banner.png)

[![npm](https://img.shields.io/npm/v/@devix-tecnologia/print-view-contract)](https://www.npmjs.com/package/@devix-tecnologia/print-view-contract)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/devix-tecnologia/print-view/blob/HEAD/LICENSE)

# Print View — contract

`@devix-tecnologia/print-view-contract`

The contract of the [Print View](https://github.com/devix-tecnologia/print-view/tree/HEAD/packages/directus-extension) Directus
extension, in plain TypeScript and with no runtime dependency: what another
extension needs to provision its own row in `print_settings` or to build the
URLs the layout builds, without depending on the bundle.

```ts
import {
  PRINT_SETTINGS_COLLECTION,
  PRINT_SETTINGS_DEFAULTS,
  normalizePrintSettings,
  renderUrlTemplate,
  normalizeSheetOptions,
  type IPrintSettings,
} from '@devix-tecnologia/print-view-contract';

const row: Partial<IPrintSettings> = {
  collection: 'badge',
  item_print_url: '/badge-print/{{code}}',
  key_field: 'code',
};

renderUrlTemplate('/badge-print/{{code}}', { item: { code: 'bd 1234' } });
// → '/badge-print/bd%201234'
```

| export                                      | what it is                                                                                    |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `PRINT_SETTINGS_COLLECTION`                 | `'print_settings'`                                                                            |
| `IPrintSettings`, `PRINT_SETTINGS_DEFAULTS` | one row per collection, and the defaults of each field                                        |
| `normalizePrintSettings`, `activeValuesOf`  | a raw row (nulls, strings) to a typed, defaulted one                                          |
| `renderUrlTemplate`, `fieldsFromTemplate`   | `{{field}}` and reserved placeholders, URL-encoded; throws on a placeholder it cannot resolve |
| `ISheetOptions`, `normalizeSheetOptions`    | paper, copies, bleed, mode — what the user chooses per sheet                                  |

```bash
pnpm --filter @devix-tecnologia/print-view-contract test
pnpm --filter @devix-tecnologia/print-view-contract build
```
