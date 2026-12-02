import {
  type CellGeometry,
  DEFAULT_CLASS_NAMES,
  formatMm,
  type PaperSize,
  pageRuleCss,
  type SheetGrid,
  sheetGridCss,
  sheetPageCss,
} from '@storytype/components/utils/print-geometry';

/**
 * The stylesheet of the composed sheet: the paper, the grid and the crop marks
 * come from `@storytype/components/utils/print-geometry` (the same geometry a
 * collection's own endpoint can use server-side); what is added here is how a cell's
 * content — an inlined fragment or an iframe — fills the cell, plus the
 * screen-only chrome.
 */
export function sheetCss(
  paper: PaperSize,
  cell: CellGeometry,
  grid: SheetGrid
): string {
  const inset = formatMm(cell.bleedMm + cell.frameMm);
  return [
    pageRuleCss(paper),
    'html,body{margin:0;background:#dfe4e8}',
    '@media print{html,body{background:#fff}}',
    sheetPageCss(paper),
    sheetGridCss(paper, cell, grid),
    // The slot covers art + bleed; the frame around it holds the crop marks.
    `.${DEFAULT_CLASS_NAMES.cell}>.${DEFAULT_CLASS_NAMES.cell}__content{position:absolute;inset:${inset};overflow:hidden}`,
    `.${DEFAULT_CLASS_NAMES.cell}__content>*{width:100%;height:100%}`,
    `.${DEFAULT_CLASS_NAMES.cell}__frame{width:100%;height:100%;border:0;display:block}`,
    `.${DEFAULT_CLASS_NAMES.cell}__empty{display:flex;align-items:center;justify-content:center;height:100%;color:#8b98a5;font:9pt Inter,system-ui,sans-serif;text-align:center;padding:4mm;box-sizing:border-box}`,
    '@media print{.print-toolbar{display:none!important}}',
  ].join('\n');
}
