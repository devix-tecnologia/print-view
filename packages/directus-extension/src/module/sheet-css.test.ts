import { PAPERS } from '@storytype/components/utils/print-geometry';
import { describe, expect, it } from 'vitest';
import { sheetCss } from './sheet-css.js';

const cell = { widthMm: 70, heightMm: 100, bleedMm: 3, frameMm: 4 };

describe('sheetCss — the whole stylesheet of the composed sheet, from the storytype geometry', () => {
  const css = sheetCss(PAPERS.a4, cell, {
    columns: 2,
    rows: 2,
    perPage: 4,
    cellWidthMm: 84,
    cellHeightMm: 114,
  });

  it('opens with the literal @page rule of the paper', () => {
    expect(css.startsWith('@page { size: 210mm 297mm; margin: 0mm; }')).toBe(
      true
    );
  });

  it('brings the page, the grid and the crop marks of the geometry package', () => {
    expect(css).toContain(
      '.print-page{position:relative;width:210mm;height:297mm;'
    );
    expect(css).toContain('grid-template-columns:repeat(2,84mm)');
    expect(css).toContain('.print-cell__mark--tl::before');
  });

  it('the cell content fills the cell — the item draws itself at the size asked for', () => {
    expect(css).toContain(
      '.print-cell>.print-cell__content{position:absolute;inset:7mm;'
    );
    expect(css).toContain(
      '.print-cell__frame{width:100%;height:100%;border:0;display:block}'
    );
  });

  it('hides the toolbar and drops the screen background when printing', () => {
    expect(css).toContain(
      '@media print{.print-toolbar{display:none!important}'
    );
  });

  it('without bleed or frame the cell content fills the whole cell', () => {
    // Crop marks off means frameMm 0: the mark rules still come from the
    // geometry package (they cost nothing), but no mark element is rendered —
    // SheetPage.test.ts proves that side.
    const plain = sheetCss(
      PAPERS.a4,
      { ...cell, bleedMm: 0, frameMm: 0 },
      { columns: 2, rows: 2, perPage: 4, cellWidthMm: 70, cellHeightMm: 100 }
    );
    expect(plain).toContain(
      '.print-cell>.print-cell__content{position:absolute;inset:0mm;'
    );
    expect(plain).toContain('grid-template-columns:repeat(2,70mm)');
  });
});
