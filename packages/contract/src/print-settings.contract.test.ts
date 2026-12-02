import { describe, expect, it } from 'vitest';
import {
  activeValuesOf,
  normalizePrintSettings,
  PRINT_SETTINGS_COLLECTION,
  PRINT_SETTINGS_DEFAULTS,
} from './print-settings.contract.js';

describe('normalizePrintSettings — the row may be missing fields, old or hand-edited', () => {
  it('fills every default for an empty row', () => {
    expect(normalizePrintSettings({}, 'badge')).toEqual({
      collection: 'badge',
      ...PRINT_SETTINGS_DEFAULTS,
    });
    expect(PRINT_SETTINGS_COLLECTION).toBe('print_settings');
  });

  it('keeps valid values and corrects invalid ones', () => {
    const s = normalizePrintSettings(
      {
        collection: 'ignored',
        item_print_url: '/badge-print/{{code}}',
        sheet_print_url: '',
        key_field: 'code',
        item_width_mm: 50,
        item_height_mm: '80',
        bleed_mm: -1,
        crop_marks: 'no',
        status_field: 'status',
        active_values: 'active, printed',
        max_items: 0,
        copies_max: 3.9,
      },
      'badge'
    );
    expect(s.collection).toBe('badge');
    expect(s.item_print_url).toBe('/badge-print/{{code}}');
    // empty string means "not configured"
    expect(s.sheet_print_url).toBeNull();
    expect(s.key_field).toBe('code');
    expect(s.item_width_mm).toBe(50);
    expect(s.item_height_mm).toBe(PRINT_SETTINGS_DEFAULTS.item_height_mm);
    expect(s.bleed_mm).toBe(PRINT_SETTINGS_DEFAULTS.bleed_mm);
    expect(s.crop_marks).toBe(true);
    expect(s.max_items).toBe(PRINT_SETTINGS_DEFAULTS.max_items);
    expect(s.copies_max).toBe(3);
  });

  it('card_image_url is just another optional template', () => {
    expect(
      normalizePrintSettings({ card_image_url: '/art/{{id}}.png' }, 'c')
        .card_image_url
    ).toBe('/art/{{id}}.png');
    expect(
      normalizePrintSettings({ card_image_url: '  ' }, 'c').card_image_url
    ).toBeNull();
    expect(normalizePrintSettings({}, 'c').card_image_url).toBeNull();
  });

  it('bleed 0 is a valid value (contour die cut), not a missing one', () => {
    expect(normalizePrintSettings({ bleed_mm: 0 }, 'c').bleed_mm).toBe(0);
  });

  it('activeValuesOf splits the csv and drops blanks', () => {
    expect(
      activeValuesOf(
        normalizePrintSettings({ active_values: ' active,printed,, ' }, 'c')
      )
    ).toEqual(['active', 'printed']);
    expect(activeValuesOf(normalizePrintSettings({}, 'c'))).toEqual([]);
  });
});
