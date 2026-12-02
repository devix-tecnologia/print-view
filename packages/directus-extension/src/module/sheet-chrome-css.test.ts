import { describe, expect, it } from 'vitest';
import { SHEET_CHROME_CSS } from './sheet-chrome-css.js';

describe('SHEET_CHROME_CSS — what the sheet page adds around PrintSheetGrid', () => {
  it('a grey desk on screen and white paper in print', () => {
    expect(SHEET_CHROME_CSS).toContain(
      'html,body{margin:0;background:#dfe4e8}'
    );
    expect(SHEET_CHROME_CSS).toContain(
      '@media print{html,body{background:#fff}}'
    );
  });

  it('the toolbar never reaches the paper', () => {
    expect(SHEET_CHROME_CSS).toContain(
      '@media print{.print-toolbar{display:none!important}}'
    );
  });
});
