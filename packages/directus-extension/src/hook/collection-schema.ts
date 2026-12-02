import type {
  CampoAlvo,
  MetaDeColecaoAlvo,
  SchemaAlvo,
} from '@devix-tecnologia/directus-schema-sdk';
import {
  PRINT_SETTINGS_COLLECTION,
  PRINT_SETTINGS_DEFAULTS,
} from '@devix-tecnologia/print-view-contract';

/** The field types this schema uses (`@directus/constants` TYPES). */
export type DirectusFieldType =
  | 'alias'
  | 'boolean'
  | 'float'
  | 'integer'
  | 'string'
  | 'text'
  | 'timestamp'
  | 'uuid';

export type DirectusFieldDefinition = CampoAlvo & { type: DirectusFieldType };

export { PRINT_SETTINGS_COLLECTION };

export const printSettingsMeta: MetaDeColecaoAlvo = {
  icon: 'print',
  display_template: '{{collection}}',
  singleton: false,
  note: 'Print settings per collection for the Print layout (directus-extension-print): item URL, sheet URL, sizes, bleed, key and status fields.',
  translations: [
    {
      language: 'en-US',
      translation: 'Print settings',
      singular: 'Print settings',
      plural: 'Print settings',
    },
    {
      language: 'pt-BR',
      translation: 'Configurações de impressão',
      singular: 'Configuração de impressão',
      plural: 'Configurações de impressão',
    },
  ],
};

const template = (
  field: string,
  note: string,
  options: Record<string, unknown> = {}
): DirectusFieldDefinition => ({
  field,
  type: 'string',
  meta: {
    interface: 'system-display-template',
    options: { collectionField: 'collection', ...options },
    note,
    width: 'full',
  },
  schema: { is_nullable: true },
});

const fieldPicker = (field: string, note: string): DirectusFieldDefinition => ({
  field,
  type: 'string',
  meta: {
    interface: 'system-field',
    options: {
      collectionField: 'collection',
      allowPrimaryKey: true,
      allowNone: true,
    },
    note,
    width: 'half',
  },
  schema: { is_nullable: true, max_length: 64 },
});

const number = (
  field: string,
  type: 'float' | 'integer',
  defaultValue: number,
  note: string,
  min = 0
): DirectusFieldDefinition => ({
  field,
  type,
  meta: { interface: 'input', options: { min }, note, width: 'half' },
  schema: { is_nullable: false, default_value: defaultValue },
});

/**
 * Columns mirror `IPrintSettings` (contract). New fields go at the end: the hook
 * adds to an existing collection whatever is missing, one by one.
 */
export const printSettingsFields: DirectusFieldDefinition[] = [
  {
    field: 'id',
    type: 'integer',
    meta: { interface: 'input', readonly: true, hidden: true },
    schema: { is_primary_key: true, has_auto_increment: true },
  },
  {
    field: 'collection',
    type: 'string',
    meta: {
      interface: 'system-collection',
      options: { includeSystem: false },
      required: true,
      note: 'The collection these settings apply to — one row per collection.',
      width: 'half',
    },
    schema: { is_nullable: false, is_unique: true, max_length: 64 },
  },
  template(
    'item_print_url',
    "Printable page of one item. Empty: the collection's Live Preview URL. Example: /my-print-endpoint/{{code}}"
  ),
  template(
    'sheet_print_url',
    "Sheet with several items rendered by the collection's own endpoint. Placeholders: {{keys}} {{bleed}} {{copies}} {{paper}} {{mode}}. Empty: the Print extension composes the sheet."
  ),
  template(
    'item_fragment_url',
    'Printable fragment of one item (HTML article + CSS) for the composed sheet. Empty: the composed sheet embeds item_print_url in a frame.'
  ),
  fieldPicker(
    'key_field',
    'Field that feeds {{key}} / {{keys}}. Empty: the primary key.'
  ),
  number(
    'item_width_mm',
    'float',
    PRINT_SETTINGS_DEFAULTS.item_width_mm,
    'Art width after the cut, in mm.'
  ),
  number(
    'item_height_mm',
    'float',
    PRINT_SETTINGS_DEFAULTS.item_height_mm,
    'Art height after the cut, in mm.'
  ),
  number(
    'bleed_mm',
    'float',
    PRINT_SETTINGS_DEFAULTS.bleed_mm,
    'Bleed in mm (guillotine). 0 for a contour die cut.'
  ),
  {
    field: 'crop_marks',
    type: 'boolean',
    meta: {
      interface: 'boolean',
      note: 'Crop marks outside the bleed on the composed sheet.',
      width: 'half',
    },
    schema: {
      is_nullable: false,
      default_value: PRINT_SETTINGS_DEFAULTS.crop_marks,
    },
  },
  fieldPicker(
    'status_field',
    'Field that says whether an item is in circulation (the "active only" option).'
  ),
  {
    field: 'active_values',
    type: 'string',
    meta: {
      interface: 'input',
      note: 'Values of status_field that mean "active", comma-separated. Example: published,active',
      width: 'half',
    },
    schema: { is_nullable: true, max_length: 255 },
  },
  template(
    'item_download_url',
    'Optional download per card (e.g. a vector of the item): /my-print-endpoint/{{key}}?format=svg'
  ),
  {
    field: 'item_download_filename',
    type: 'string',
    meta: {
      interface: 'input',
      note: 'File name of the download, a template over the item. Example: label-{{code}}.svg',
      width: 'half',
    },
    schema: { is_nullable: true, max_length: 255 },
  },
  template(
    'card_image_url',
    'Image of the item for its card in the list — any image the collection serves. Empty: the collection icon. Example: /my-print-endpoint/{{key}}?format=png'
  ),
  template(
    'card_template',
    "Text of each card. Empty: the collection's display template."
  ),
  number(
    'max_items',
    'integer',
    PRINT_SETTINGS_DEFAULTS.max_items,
    'Ceiling of items in one "print all".',
    1
  ),
  number(
    'copies_max',
    'integer',
    PRINT_SETTINGS_DEFAULTS.copies_max,
    'Ceiling of copies of each item.',
    1
  ),
];

/** Creates what is missing; never touches what the operator already tuned. */
export const printSettingsTarget = {
  campos: printSettingsFields,
  colecao: PRINT_SETTINGS_COLLECTION,
  metaDaColecao: printSettingsMeta,
  metaReconciliada: [],
} satisfies SchemaAlvo;
