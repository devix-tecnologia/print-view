import {
  normalizePrintSettings,
  normalizeSheetOptions,
} from '@devix-tecnologia/print-view-contract';
import { describe, expect, it } from 'vitest';
import {
  buildCardImage,
  buildItemDownload,
  buildItemPrintUrl,
  buildSheetUrl,
  itemKey,
} from './sheet-url.js';

const item = { id: 'a', code: 'bd-1234', status: 'active' };

describe('itemKey', () => {
  it('reads key_field, falling back to the pk', () => {
    expect(
      itemKey(item, 'id', normalizePrintSettings({ key_field: 'code' }, 'c'))
    ).toBe('bd-1234');
    expect(itemKey(item, 'id', normalizePrintSettings({}, 'c'))).toBe('a');
  });
});

describe('buildItemPrintUrl', () => {
  it('renders item_print_url under the public root', () => {
    const s = normalizePrintSettings(
      { item_print_url: '/badge-print/{{code}}' },
      'c'
    );
    expect(buildItemPrintUrl('/directus', s, item, 'id', null)).toBe(
      '/directus/badge-print/bd-1234'
    );
  });

  it('falls back to the collection preview_url, and to null when there is neither', () => {
    const s = normalizePrintSettings({}, 'c');
    expect(buildItemPrintUrl('', s, item, 'id', '/preview/{{id}}')).toBe(
      '/preview/a'
    );
    expect(buildItemPrintUrl('', s, item, 'id', null)).toBeNull();
  });

  it('a template that cannot be rendered yields null instead of a broken link', () => {
    const s = normalizePrintSettings({ item_print_url: '/x/{{missing}}' }, 'c');
    expect(buildItemPrintUrl('', s, item, 'id', null)).toBeNull();
  });
});

describe('buildItemDownload', () => {
  it('gives href and file name; the name falls back to the key', () => {
    const s = normalizePrintSettings(
      {
        key_field: 'code',
        item_download_url: '/badge-print/{{key}}?format=svg',
        item_download_filename: 'qr-{{code}}.svg',
      },
      'c'
    );
    expect(buildItemDownload('', s, item, 'id')).toEqual({
      href: '/badge-print/bd-1234?format=svg',
      filename: 'qr-bd-1234.svg',
    });
    expect(
      buildItemDownload(
        '',
        normalizePrintSettings({ item_download_url: '/d/{{key}}' }, 'c'),
        item,
        'id'
      )
    ).toEqual({ href: '/d/a', filename: 'a' });
  });

  it('is null when the collection has no download', () => {
    expect(
      buildItemDownload('', normalizePrintSettings({}, 'c'), item, 'id')
    ).toBeNull();
  });
});

describe('buildCardImage', () => {
  it('renders card_image_url under the public root', () => {
    const s = normalizePrintSettings(
      { card_image_url: '/art/{{key}}.png', key_field: 'code' },
      'c'
    );
    expect(buildCardImage('/directus', s, item, 'id')).toBe(
      '/directus/art/bd-1234.png'
    );
  });

  it('is null without the template, and null when it cannot be filled', () => {
    expect(
      buildCardImage('', normalizePrintSettings({}, 'c'), item, 'id')
    ).toBeNull();
    expect(
      buildCardImage(
        '',
        normalizePrintSettings({ card_image_url: '/art/{{missing}}' }, 'c'),
        item,
        'id'
      )
    ).toBeNull();
  });
});

describe('buildSheetUrl', () => {
  const options = normalizeSheetOptions({
    paper: 'a3',
    copies: 2,
    bleed: false,
    mode: 'bw',
  });

  it('uses sheet_print_url when the collection has one — strategy (a)', () => {
    const s = normalizePrintSettings(
      {
        sheet_print_url:
          '/badge-print/sheet?codes={{keys}}&bleed={{bleed}}&copies={{copies}}&paper={{paper}}&mode={{mode}}',
        bleed_mm: 3,
      },
      'badge'
    );
    expect(buildSheetUrl('/directus', s, ['bd-1234', 'bd-1235'], options)).toBe(
      '/directus/badge-print/sheet?codes=bd-1234%2Cbd-1235&bleed=0&copies=2&paper=a3&mode=bw'
    );
    expect(buildSheetUrl('', s, ['bd-1234'], normalizeSheetOptions(null))).toBe(
      '/badge-print/sheet?codes=bd-1234&bleed=3&copies=1&paper=a4&mode='
    );
  });

  it('falls back to the module route when there is no sheet_print_url — strategy (b)', () => {
    const s = normalizePrintSettings({ bleed_mm: 3 }, 'print_demo');
    expect(buildSheetUrl('/directus', s, ['1', '2'], options)).toBe(
      '/directus/admin/print/sheet?collection=print_demo&keys=1%2C2&paper=a3&copies=2&bleed=0&mode=bw'
    );
  });

  it('is null without keys', () => {
    expect(
      buildSheetUrl('', normalizePrintSettings({}, 'c'), [], options)
    ).toBeNull();
  });
});
