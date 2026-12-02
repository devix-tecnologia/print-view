import {
  fieldsFromTemplate,
  type IPrintSettings,
} from '@devix-tecnologia/print-view-contract';

/**
 * Only the fields the card and the URL templates read — never the whole item,
 * so a credential column never travels to the list by accident.
 */
export function fieldsToFetch(
  primaryKey: string,
  cardTemplate: string | null,
  settings: IPrintSettings
): string[] {
  const fields = new Set<string>([primaryKey]);
  if (settings.key_field) fields.add(settings.key_field);
  if (settings.status_field) fields.add(settings.status_field);
  for (const template of [
    cardTemplate,
    settings.item_print_url,
    settings.item_fragment_url,
    settings.item_download_url,
    settings.item_download_filename,
    settings.card_image_url,
  ])
    for (const field of fieldsFromTemplate(template)) fields.add(field);
  return [...fields];
}

/**
 * Whether the card text already prints that field. The card shows the key in
 * its footer so an item is always identifiable; when the template says it too,
 * the footer would just repeat it.
 */
export function templateShowsField(
  template: string | null,
  field: string
): boolean {
  return fieldsFromTemplate(template).includes(field);
}
