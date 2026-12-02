import { describe, expect, it } from 'vitest';
import { artScale, mmToPx, PX_PER_MM } from './art-scale.js';

describe('mmToPx — CSS millimetres are a fixed ratio, not the screen dpi', () => {
  it('uses the 96dpi CSS inch, which is what the fragment draws itself in', () => {
    expect(PX_PER_MM).toBeCloseTo(3.7795, 3);
    expect(mmToPx(70)).toBeCloseTo(264.57, 1);
    expect(mmToPx(0)).toBe(0);
  });
});

describe('artScale — the real art shrunk to fit the card, never enlarged', () => {
  const item = { widthMm: 70, heightMm: 100 };

  it('fits by whichever axis is tighter', () => {
    // 70×100mm is 264.6×377.9px; a 200×150 box is limited by the height
    expect(artScale(item, { width: 200, height: 150 })).toBeCloseTo(
      150 / 377.95,
      3
    );
    // a wide, short box is limited by the width
    expect(artScale(item, { width: 100, height: 400 })).toBeCloseTo(
      100 / 264.57,
      3
    );
  });

  it('never scales past 1: a small item stays its own size instead of blurring', () => {
    expect(
      artScale({ widthMm: 20, heightMm: 20 }, { width: 400, height: 400 })
    ).toBe(1);
  });

  it('is 0 when the box has no area yet, so nothing is drawn at a bogus scale', () => {
    expect(artScale(item, { width: 0, height: 150 })).toBe(0);
    expect(artScale(item, { width: 200, height: 0 })).toBe(0);
  });
});
