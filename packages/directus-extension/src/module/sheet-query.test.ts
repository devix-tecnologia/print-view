import { PAPERS } from '@storytype/components/utils/print-geometry';
import { describe, expect, it } from 'vitest';
import { parseSheetQuery } from './sheet-query.js';

describe('parseSheetQuery — the query the layout builds, read back', () => {
  it('reads what buildSheetUrl writes', () => {
    expect(
      parseSheetQuery({
        collection: 'print_demo',
        keys: '1,2,3',
        paper: 'a3',
        copies: '2',
        bleed: '0',
        mode: 'bw',
      })
    ).toEqual({
      status: 'ok',
      query: {
        collection: 'print_demo',
        keys: ['1', '2', '3'],
        paper: PAPERS.a3,
        paperLabel: 'a3',
        copies: 2,
        bleedMm: 0,
        mode: 'bw',
      },
    });
  });

  it('falls back to A4, 1 copy, no bleed and auto mode when the query omits them', () => {
    const parsed = parseSheetQuery({ collection: 'c', keys: 'a' });
    expect(parsed).toMatchObject({
      status: 'ok',
      query: {
        paper: PAPERS.a4,
        paperLabel: 'a4',
        copies: 1,
        bleedMm: 0,
        mode: '',
      },
    });
  });

  it('accepts a custom paper as <w>x<h>', () => {
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', paper: '100x150' })
    ).toMatchObject({
      status: 'ok',
      query: {
        paper: { widthMm: 100, heightMm: 150, marginMm: 10 },
        paperLabel: '100x150',
      },
    });
  });

  it('trims and drops empty keys, and keeps the order given', () => {
    expect(
      parseSheetQuery({ collection: 'c', keys: ' b , a ,, c ' })
    ).toMatchObject({
      status: 'ok',
      query: { keys: ['b', 'a', 'c'] },
    });
  });

  it('accepts repeated query params (vue-router gives an array) by taking the first', () => {
    expect(
      parseSheetQuery({ collection: ['c', 'other'], keys: ['a'] })
    ).toMatchObject({
      status: 'ok',
      query: { collection: 'c', keys: ['a'] },
    });
  });

  it('is invalid without a collection or without keys — the page says so instead of fetching', () => {
    expect(parseSheetQuery({ keys: 'a' })).toEqual({
      status: 'invalid',
      reason: 'no-collection',
    });
    expect(parseSheetQuery({ collection: 'c' })).toEqual({
      status: 'invalid',
      reason: 'no-keys',
    });
    expect(parseSheetQuery({ collection: 'c', keys: ' , ' })).toEqual({
      status: 'invalid',
      reason: 'no-keys',
    });
  });

  it('an unknown paper is invalid, not a silent A4', () => {
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', paper: 'letter' })
    ).toEqual({
      status: 'invalid',
      reason: 'bad-paper',
    });
  });

  it('clamps copies to at least one and ignores junk', () => {
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', copies: '0' })
    ).toMatchObject({ query: { copies: 1 } });
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', copies: 'x' })
    ).toMatchObject({ query: { copies: 1 } });
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', copies: '2.7' })
    ).toMatchObject({ query: { copies: 2 } });
  });

  it('a negative or junk bleed becomes 0, and an unknown mode becomes auto', () => {
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', bleed: '-3' })
    ).toMatchObject({ query: { bleedMm: 0 } });
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', bleed: '3' })
    ).toMatchObject({ query: { bleedMm: 3 } });
    expect(
      parseSheetQuery({ collection: 'c', keys: 'a', mode: 'sepia' })
    ).toMatchObject({ query: { mode: '' } });
  });
});
