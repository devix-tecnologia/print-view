/**
 * A CSS millimetre is a fixed fraction of the CSS inch (96px), not a physical
 * measurement of the screen. The printable fragment draws itself in mm, so this
 * is the ratio that turns its declared size into the pixels it will occupy in
 * the card.
 */
export const PX_PER_MM = 96 / 25.4;

export function mmToPx(mm: number): number {
  return mm * PX_PER_MM;
}

export interface ArtSize {
  widthMm: number;
  heightMm: number;
}

export interface Box {
  width: number;
  height: number;
}

/**
 * How much to shrink the real art to fit the card's box. Never above 1: the
 * fragment is drawn for its physical size, and blowing it up would only blur
 * what it says. `0` while the box has no area yet, so the card does not paint
 * the art at a scale it will have to correct.
 */
export function artScale(art: ArtSize, box: Box): number {
  if (box.width <= 0 || box.height <= 0) return 0;
  const width = mmToPx(art.widthMm);
  const height = mmToPx(art.heightMm);
  if (width <= 0 || height <= 0) return 0;
  return Math.min(box.width / width, box.height / height, 1);
}
