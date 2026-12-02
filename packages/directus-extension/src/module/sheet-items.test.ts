import { describe, expect, it } from 'vitest';
import { expandCopies, orderByKeys } from './sheet-items.js';

const items = [
  { id: 2, title: 'Bravo' },
  { id: 1, title: 'Alpha' },
  { id: 3, title: 'Charlie' },
];

describe('orderByKeys — the sheet prints in the order the layout selected', () => {
  it('reorders the fetched items to match the keys of the query', () => {
    expect(
      orderByKeys(items, ['3', '1', '2'], 'id').map((i) => i.title)
    ).toEqual(['Charlie', 'Alpha', 'Bravo']);
  });

  it('drops keys with no item (deleted between the click and the page) without a hole', () => {
    expect(
      orderByKeys(items, ['1', '99', '2'], 'id').map((i) => i.title)
    ).toEqual(['Alpha', 'Bravo']);
  });

  it('compares as text — a numeric pk arrives from the URL as a string', () => {
    expect(
      orderByKeys([{ code: 'bd-1234' }], ['bd-1234'], 'code')
    ).toHaveLength(1);
  });

  it('a key repeated in the query prints the item again', () => {
    expect(orderByKeys(items, ['1', '1'], 'id').map((i) => i.title)).toEqual([
      'Alpha',
      'Alpha',
    ]);
  });
});

describe('expandCopies', () => {
  it('repeats each item side by side — copies are the reserve of that item', () => {
    expect(
      expandCopies([{ id: 1 }, { id: 2 }], 2).map((c) => c.item.id)
    ).toEqual([1, 1, 2, 2]);
  });

  it('numbers each cell so v-for has a stable key', () => {
    expect(
      expandCopies([{ id: 1 }, { id: 2 }], 2).map((c) => c.cellKey)
    ).toEqual(['0-0', '0-1', '1-0', '1-1']);
  });

  it('one copy is the list itself', () => {
    expect(expandCopies([{ id: 1 }], 1)).toEqual([
      { item: { id: 1 }, cellKey: '0-0' },
    ]);
    expect(expandCopies([], 3)).toEqual([]);
  });
});
