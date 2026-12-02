import { describe, expect, it } from 'vitest';
import {
  modeParam,
  normalizeSheetOptions,
  paperParam,
  SHEET_OPTIONS_DEFAULTS,
} from './sheet-options.js';

describe('normalizeSheetOptions — layout_options may be null, old or hand-edited', () => {
  it('null → defaults: A4, 1 copy, bleed on, mode auto, active only', () => {
    expect(normalizeSheetOptions(null)).toEqual(SHEET_OPTIONS_DEFAULTS);
    expect(SHEET_OPTIONS_DEFAULTS).toEqual({
      paper: 'a4',
      paperWidthMm: 210,
      paperHeightMm: 297,
      copies: 1,
      bleed: true,
      mode: 'auto',
      activeOnly: true,
      cardTemplate: null,
      realArt: false,
    });
  });

  it('realArt is off by default — the real art costs a request per card', () => {
    expect(normalizeSheetOptions(null).realArt).toBe(false);
    expect(normalizeSheetOptions({ realArt: true }).realArt).toBe(true);
    expect(normalizeSheetOptions({ realArt: 'sim' }).realArt).toBe(false);
  });

  it('keeps what is valid and corrects what is not', () => {
    expect(
      normalizeSheetOptions({
        paper: 'custom',
        paperWidthMm: 100,
        paperHeightMm: 150,
        copies: 3,
        bleed: false,
        mode: 'bw',
        activeOnly: false,
        cardTemplate: '{{title}}',
      })
    ).toEqual({
      paper: 'custom',
      paperWidthMm: 100,
      paperHeightMm: 150,
      copies: 3,
      bleed: false,
      mode: 'bw',
      activeOnly: false,
      cardTemplate: '{{title}}',
      realArt: false,
    });
    expect(
      normalizeSheetOptions({ cardTemplate: '  ' }).cardTemplate
    ).toBeNull();
    expect(
      normalizeSheetOptions({ paper: 'letter', copies: 0, mode: 'sepia' })
    ).toEqual(SHEET_OPTIONS_DEFAULTS);
    expect(normalizeSheetOptions({ copies: 2.7 }).copies).toBe(2);
  });

  it('caps copies by the collection maximum', () => {
    expect(normalizeSheetOptions({ copies: 99 }).copies).toBe(10);
    expect(normalizeSheetOptions({ copies: 99 }, 3).copies).toBe(3);
  });

  it('paperParam is the name or <w>x<h> for custom; modeParam is empty in auto', () => {
    expect(paperParam(normalizeSheetOptions({ paper: 'a3' }))).toBe('a3');
    expect(
      paperParam(
        normalizeSheetOptions({
          paper: 'custom',
          paperWidthMm: 100,
          paperHeightMm: 150,
        })
      )
    ).toBe('100x150');
    expect(modeParam(normalizeSheetOptions(null))).toBe('');
    expect(modeParam(normalizeSheetOptions({ mode: 'color' }))).toBe('color');
  });
});
