/**
 * PrintCard — tipos do componente.
 *
 * O padrão storytype pede o contrato num arquivo próprio: quem for usar o
 * componente lê as props aqui, sem abrir o `.vue`.
 */
import type { Item, ItemDownload } from '../../../layout/sheet-url.js';

export interface PrintCardProps {
  item: Item;
  collection: string;
  icon: string;
  template: string | null;
  itemLink: string;
  keyLabel: string;
  statusText: string | null;
  /** `null`: the collection has no notion of active. */
  active: boolean | null;
  selected: boolean;
  selectable: boolean;
  /** Image of the item; `null` falls back to the collection's icon. */
  imageUrl: string | null;
  /** Real art mode: the collection's printable fragment for this item. */
  artUrl: string | null;
  artWidthMm: number;
  artHeightMm: number;
  /** Fetches the fragment. Given by the layout, which owns the api client. */
  fetchArt: (url: string) => Promise<string>;
  /** The card text does not print the key, so the footer has to. */
  showKey: boolean;
  printUrl: string | null;
  download: ItemDownload | null;
  toggle: () => void;
}

export type PrintCardEmits = Record<string, never>;

export type PrintCardModels = Record<string, never>;

export interface PrintCardType {
  props: PrintCardProps;
  emits: PrintCardEmits;
  models: PrintCardModels;
}
