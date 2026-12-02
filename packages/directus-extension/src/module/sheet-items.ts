export type Item = Record<string, unknown>;

/**
 * The sheet prints in the order the layout selected, not in the order the API
 * answered (`filter[_in]` does not preserve it). A key with no item — deleted
 * between the click and this page — is skipped instead of leaving a hole.
 */
export function orderByKeys(
  items: readonly Item[],
  keys: readonly string[],
  keyField: string
): Item[] {
  const byKey = new Map(items.map((item) => [String(item[keyField]), item]));
  return keys
    .map((key) => byKey.get(key))
    .filter((item): item is Item => item !== undefined);
}

export interface SheetCellItem {
  item: Item;
  /** Stable `v-for` key: the item's position and the copy's. */
  cellKey: string;
}

/** Copies of an item are its reserve, so they come out side by side. */
export function expandCopies(
  items: readonly Item[],
  copies: number
): SheetCellItem[] {
  return items.flatMap((item, index) =>
    Array.from({ length: Math.max(1, copies) }, (_unused, copy) => ({
      item,
      cellKey: `${index}-${copy}`,
    }))
  );
}
