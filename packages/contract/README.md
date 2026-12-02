# Print View — contract

`@devix-tecnologia/print-view-contract`

The contract of the [Print View](../directus-extension/README.md) Directus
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
