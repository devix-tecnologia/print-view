import { normalizePrintSettings } from '@devix-tecnologia/print-view-contract';
import { describe, expect, it } from 'vitest';
import { cellSource } from './sheet-cell.js';

const item = { id: 7, code: 'bd-1234' };

describe('cellSource — the hybrid of §6: fragment when the collection has one, frame otherwise', () => {
  it('prefers item_fragment_url: one document, fetched with the user session', () => {
    const settings = normalizePrintSettings(
      {
        item_fragment_url: '/badge-print/{{key}}?format=fragment&mode={{mode}}',
        key_field: 'code',
      },
      'c'
    );
    expect(cellSource('/directus', settings, item, 'id', 'bw')).toEqual({
      kind: 'fragment',
      url: '/directus/badge-print/bd-1234?format=fragment&mode=bw',
    });
  });

  it('falls back to a frame of item_print_url, carrying the cell geometry', () => {
    const settings = normalizePrintSettings(
      {
        item_print_url:
          '/art/{{key}}?w={{width}}&h={{height}}&bleed={{bleed}}&mode={{mode}}',
        item_width_mm: 70,
        item_height_mm: 100,
        bleed_mm: 3,
      },
      'c'
    );
    expect(cellSource('', settings, item, 'id', '')).toEqual({
      kind: 'frame',
      url: '/art/7?w=70&h=100&bleed=3&mode=',
    });
  });

  it('falls back to the collection preview_url when there is no item_print_url either', () => {
    expect(
      cellSource(
        '',
        normalizePrintSettings({}, 'c'),
        item,
        'id',
        '',
        '/items/c/{{id}}'
      )
    ).toEqual({
      kind: 'frame',
      url: '/items/c/7',
    });
  });

  it('is "none" when the collection has no printable URL at all', () => {
    expect(
      cellSource('', normalizePrintSettings({}, 'c'), item, 'id', '')
    ).toEqual({ kind: 'none' });
  });

  it('is "none" when the template cannot be filled — a broken URL would print blank', () => {
    const settings = normalizePrintSettings(
      { item_print_url: '/art/{{missing}}' },
      'c'
    );
    expect(cellSource('', settings, item, 'id', '')).toEqual({ kind: 'none' });
  });
});
