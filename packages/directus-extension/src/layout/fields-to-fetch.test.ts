import { normalizePrintSettings } from '@devix-tecnologia/print-view-contract';
import { describe, expect, it } from 'vitest';
import { fieldsToFetch, templateShowsField } from './fields-to-fetch.js';

describe('fieldsToFetch — only what the templates read, never more', () => {
  it('collects pk, key, status and every template field, deduplicated', () => {
    const settings = normalizePrintSettings(
      {
        item_print_url: '/badge-print/{{code}}',
        item_download_url: '/badge-print/{{code}}?format=svg',
        item_download_filename: 'qr-{{code}}.svg',
        key_field: 'code',
        status_field: 'status',
      },
      'badge'
    );
    expect(
      fieldsToFetch('id', '{{code}} — {{holder}} ({{status}})', settings)
    ).toEqual(['id', 'code', 'status', 'holder']);
  });

  it('includes the fields the card image needs', () => {
    const settings = normalizePrintSettings(
      { card_image_url: '/art/{{slug}}.png' },
      'c'
    );
    expect(fieldsToFetch('id', null, settings)).toEqual(['id', 'slug']);
  });

  it('is just the pk when nothing else is configured', () => {
    expect(fieldsToFetch('id', null, normalizePrintSettings({}, 'c'))).toEqual([
      'id',
    ]);
  });

  it('ignores reserved placeholders and $-specials of the display template', () => {
    expect(
      fieldsToFetch(
        'id',
        '{{$thumbnail}} {{title}}',
        normalizePrintSettings({ sheet_print_url: '/f?k={{keys}}' }, 'c')
      )
    ).toEqual(['id', 'title']);
  });
});

describe('templateShowsField — the card must not repeat the key twice', () => {
  it('is true when the template already prints that field', () => {
    expect(templateShowsField('{{code}} — {{holder}}', 'code')).toBe(true);
    expect(templateShowsField('{{ code }}', 'code')).toBe(true);
  });

  it('is false for another field, for no template and for a lookalike name', () => {
    expect(templateShowsField('{{holder}}', 'code')).toBe(false);
    expect(templateShowsField(null, 'code')).toBe(false);
    expect(templateShowsField('{{code_old}}', 'code')).toBe(false);
  });
});
