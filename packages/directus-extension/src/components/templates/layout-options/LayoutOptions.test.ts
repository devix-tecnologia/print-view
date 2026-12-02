// @vitest-environment jsdom

import {
  normalizePrintSettings,
  normalizeSheetOptions,
} from '@devix-tecnologia/print-view-contract';
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { APP_STUBS, testI18n } from '../../../mocks/test-i18n.js';
import LayoutOptions from './LayoutOptions.vue';

const settings = normalizePrintSettings(
  {
    status_field: 'status',
    active_values: 'active,printed',
    bleed_mm: 3,
    copies_max: 5,
  },
  'c'
);

function mountOptions(
  props: Record<string, unknown> = {},
  locale: 'en-US' | 'pt-BR' = 'en-US'
) {
  return mount(LayoutOptions, {
    props: {
      ready: true,
      collection: 'badge',
      options: normalizeSheetOptions(null),
      settings,
      setOption: vi.fn(),
      ...props,
    },
    global: { plugins: [testI18n(locale)], stubs: APP_STUBS },
  });
}

describe('LayoutOptions', () => {
  it('paper select emits the option; custom paper reveals width and height', async () => {
    const setOption = vi.fn();
    const w = mountOptions({ setOption });
    expect(w.findAll('.v-input')).toHaveLength(1); // copies only
    await w.find('.v-select').setValue('a3');
    expect(setOption).toHaveBeenCalledWith('paper', 'a3');

    const custom = mountOptions({
      options: normalizeSheetOptions({ paper: 'custom' }),
    });
    expect(custom.findAll('.v-input')).toHaveLength(3);
  });

  it('copies are capped by copies_max of the collection', async () => {
    const setOption = vi.fn();
    const w = mountOptions({ setOption });
    const copies = w.find('.v-input[type="number"]');
    expect(copies.attributes('max')).toBe('5');
    await copies.setValue('3');
    expect(setOption).toHaveBeenCalledWith('copies', 3);
  });

  it('bleed and active-only checkboxes carry the collection values in their labels', async () => {
    const setOption = vi.fn();
    const w = mountOptions({ setOption });
    const boxes = w.findAll('.v-checkbox');
    expect(boxes[0]!.attributes('data-label')).toBe(
      'Bleed of 3mm (guillotine)'
    );
    expect(boxes[1]!.attributes('data-label')).toBe(
      'Active only (active, printed)'
    );
    await boxes[0]!.trigger('change');
    expect(setOption).toHaveBeenCalledWith('bleed', false);
  });

  it('hides bleed when the collection has none and active-only when it has no status', () => {
    const w = mountOptions({
      settings: normalizePrintSettings({ bleed_mm: 0 }, 'c'),
    });
    expect(w.findAll('.v-checkbox')).toHaveLength(0);
  });

  it('mode radios and card template picker emit; nothing renders when not ready', async () => {
    const setOption = vi.fn();
    const w = mountOptions({ setOption });
    await w.findAll('.v-select')[1]!.setValue('bw');
    expect(setOption).toHaveBeenCalledWith('mode', 'bw');
    await w.find('.v-template').setValue('{{holder}}');
    expect(setOption).toHaveBeenCalledWith('cardTemplate', '{{holder}}');
    expect(mountOptions({ ready: false }).find('.v-select').exists()).toBe(
      false
    );
  });

  it('offers real art only when the collection has a printable fragment', async () => {
    expect(mountOptions().find('.print-real-art').exists()).toBe(false);

    const withFragment = normalizePrintSettings(
      { ...settings, item_fragment_url: '/frag/{{id}}' },
      'c'
    );
    const setOption = vi.fn();
    const w = mountOptions({ settings: withFragment, setOption });
    const box = w.find('.print-real-art');
    expect(box.attributes('data-label')).toBe('Draw the real art on each card');
    // the change event lives on the input inside the label
    await box.find('.v-checkbox').trigger('change');
    expect(setOption).toHaveBeenCalledWith('realArt', true);
  });

  it('says how many items fit a page, from the real geometry', () => {
    // 70×100 art + 3mm bleed + 4mm frame = 84×114mm cells → A4 fits 2×2
    expect(mountOptions().find('.print-per-page').text()).toBe(
      '4 per page (2 × 2)'
    );
    expect(
      mountOptions({ options: normalizeSheetOptions({ paper: 'a3' }) })
        .find('.print-per-page')
        .text()
    ).toBe('9 per page (3 × 3)');
  });

  it('bleed off shrinks the cell, so more items can fit', () => {
    // 52×80 art with a 4mm mark frame: 66×94mm cells with bleed (2×2), 60×88
    // without it (3×3) — the count follows the geometry, not a guess.
    const small = normalizePrintSettings(
      { item_width_mm: 52, item_height_mm: 80, bleed_mm: 3 },
      'c'
    );
    expect(
      mountOptions({ settings: small }).find('.print-per-page').text()
    ).toBe('4 per page (2 × 2)');
    expect(
      mountOptions({
        settings: small,
        options: normalizeSheetOptions({ bleed: false }),
      })
        .find('.print-per-page')
        .text()
    ).toBe('9 per page (3 × 3)');
  });

  it('a custom paper too small for one item says so instead of a count', () => {
    const w = mountOptions({
      options: normalizeSheetOptions({
        paper: 'custom',
        paperWidthMm: 50,
        paperHeightMm: 50,
      }),
    });
    expect(w.find('.print-per-page').text()).toBe(
      'The item does not fit this paper.'
    );
  });

  it('speaks the user language', () => {
    const w = mountOptions({}, 'pt-BR');
    expect(w.text()).toContain('Cópias de cada item');
    expect(w.find('.print-per-page').text()).toBe('4 por página (2 × 2)');
  });
});
