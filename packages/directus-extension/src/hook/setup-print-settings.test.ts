import { DirectusServicosFake } from '@devix-tecnologia/directus-schema-sdk';
import {
  PRINT_SETTINGS_COLLECTION,
  PRINT_SETTINGS_DEFAULTS,
} from '@devix-tecnologia/print-view-contract';
import { describe, expect, it, vi } from 'vitest';
import { printSettingsFields, printSettingsMeta } from './collection-schema.js';
import { setupPrintSettings } from './setup-print-settings.js';

function createContext(directus: DirectusServicosFake) {
  const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn() };
  return { context: { ...directus.contexto(), logger }, logger };
}

const fieldsOf = (directus: DirectusServicosFake) =>
  (directus.campos.get(PRINT_SETTINGS_COLLECTION) ?? []).map((f) => f.field);

describe('setupPrintSettings', () => {
  it('creates print_settings with every field when it does not exist', async () => {
    const directus = new DirectusServicosFake();

    await setupPrintSettings(createContext(directus).context);

    expect(directus.colecoes.get(PRINT_SETTINGS_COLLECTION)).toEqual(
      printSettingsMeta
    );
    expect(fieldsOf(directus)).toEqual(printSettingsFields.map((f) => f.field));
  });

  it('adds the fields an older install is missing, and leaves the rest as the operator set them', async () => {
    const tuned = { ...printSettingsFields[1]!, meta: { note: 'by hand' } };
    const directus = new DirectusServicosFake({
      colecoes: [
        {
          campos: [printSettingsFields[0]!, tuned],
          collection: PRINT_SETTINGS_COLLECTION,
          meta: {},
        },
      ],
    });

    await setupPrintSettings(createContext(directus).context);

    expect(fieldsOf(directus).sort()).toEqual(
      printSettingsFields.map((f) => f.field).sort()
    );
    expect(
      directus.campos
        .get(PRINT_SETTINGS_COLLECTION)
        ?.find((f) => f.field === tuned.field)?.meta
    ).toEqual({ note: 'by hand' });
  });

  it('running again changes nothing', async () => {
    const directus = new DirectusServicosFake();
    await setupPrintSettings(createContext(directus).context);
    const writes = directus.escritas;

    await setupPrintSettings(createContext(directus).context);

    expect(directus.escritas).toBe(writes);
  });

  it('never throws — a Directus error becomes logger.error', async () => {
    const directus = new DirectusServicosFake();
    const { context, logger } = createContext(directus);
    context.services.CollectionsService = class {
      constructor() {
        throw new Error('boom');
      }
    } as never;

    await expect(setupPrintSettings(context)).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('boom'));
  });

  it('when the collections cannot be listed, creates nothing blindly', async () => {
    const directus = new DirectusServicosFake();
    const { context } = createContext(directus);
    const Original = context.services.CollectionsService;
    context.services.CollectionsService = class extends Original {
      override readByQuery() {
        return Promise.reject(new Error('db'));
      }
    } as never;

    await setupPrintSettings(context);

    expect(directus.colecoes.has(PRINT_SETTINGS_COLLECTION)).toBe(false);
  });
});

describe('print_settings schema', () => {
  const byName = Object.fromEntries(
    printSettingsFields.map((f) => [f.field, f])
  );

  it('has every IPrintSettings field plus the id, and the collection is unique', () => {
    const expected = [
      'id',
      'collection',
      ...Object.keys(PRINT_SETTINGS_DEFAULTS),
    ].sort();
    expect(Object.keys(byName).sort()).toEqual(expected);
    expect(byName.collection!.schema).toMatchObject({
      is_unique: true,
      is_nullable: false,
    });
    expect(byName.collection!.meta?.interface).toBe('system-collection');
  });

  it('templates and field pickers use the system interfaces bound to the collection field', () => {
    for (const name of [
      'item_print_url',
      'sheet_print_url',
      'item_fragment_url',
      'item_download_url',
      'card_template',
    ]) {
      expect(byName[name]!.meta?.interface, name).toBe(
        'system-display-template'
      );
      expect(byName[name]!.meta?.options, name).toMatchObject({
        collectionField: 'collection',
      });
    }
    for (const name of ['key_field', 'status_field']) {
      expect(byName[name]!.meta?.interface, name).toBe('system-field');
      expect(byName[name]!.meta?.options, name).toMatchObject({
        collectionField: 'collection',
        allowNone: true,
      });
    }
  });

  it('numbers default to the contract defaults', () => {
    expect(byName.item_width_mm!.schema?.default_value).toBe(
      PRINT_SETTINGS_DEFAULTS.item_width_mm
    );
    expect(byName.item_height_mm!.schema?.default_value).toBe(
      PRINT_SETTINGS_DEFAULTS.item_height_mm
    );
    expect(byName.bleed_mm!.schema?.default_value).toBe(
      PRINT_SETTINGS_DEFAULTS.bleed_mm
    );
    expect(byName.crop_marks!.schema?.default_value).toBe(
      PRINT_SETTINGS_DEFAULTS.crop_marks
    );
    expect(byName.max_items!.schema?.default_value).toBe(
      PRINT_SETTINGS_DEFAULTS.max_items
    );
    expect(byName.copies_max!.schema?.default_value).toBe(
      PRINT_SETTINGS_DEFAULTS.copies_max
    );
  });

  it('the collection shows as a system-like settings collection', () => {
    expect(printSettingsMeta).toMatchObject({
      icon: 'print',
      display_template: '{{collection}}',
      singleton: false,
    });
  });
});
