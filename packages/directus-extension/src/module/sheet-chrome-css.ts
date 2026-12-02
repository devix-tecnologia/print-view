/**
 * Screen-only chrome around the composed sheet: a grey desk on screen, white
 * paper and no toolbar in print. Injected only while the sheet page is open,
 * so it never reaches the rest of the Directus app.
 */
export const SHEET_CHROME_CSS = [
  'html,body{margin:0;background:#dfe4e8}',
  '@media print{html,body{background:#fff}}',
  '@media print{.print-toolbar{display:none!important}}',
].join('\n');
