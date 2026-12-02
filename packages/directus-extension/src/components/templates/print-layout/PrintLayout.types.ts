/**
 * PrintLayout — tipos do componente.
 *
 * O padrão storytype pede o contrato num arquivo próprio: quem for usar o
 * componente lê as props aqui, sem abrir o `.vue`.
 */
import type { Item, ItemDownload } from '../../../layout/sheet-url.js';
import type { PrintSettingsState } from '../../../layout/use-print-settings.js';

export interface PrintLayoutProps {
  settingsState: PrintSettingsState;
  settingsEditUrl: string;
  collection: string;
  collectionIcon: string;
  primaryKey: string;
  cardTemplate: string | null;
  items: readonly Item[];
  loading: boolean;
  error: unknown;
  selection: readonly (string | number)[];
  showSelect: 'none' | 'one' | 'multiple';
  page: number;
  totalPages: number;
  itemCount: number | null;
  keyOf: (item: Item) => unknown;
  printUrlOf: (item: Item) => string | null;
  downloadOf: (item: Item) => ItemDownload | null;
  isActive: (item: Item) => boolean | null;
  statusOf: (item: Item) => string | null;
  imageOf: (item: Item) => string | null;
  artUrlOf: (item: Item) => string | null;
  fetchArt: (url: string) => Promise<string>;
  artWidthMm: number;
  artHeightMm: number;
  showKeyInFooter: boolean;
  toggleSelection: (id: string | number) => void;
  goToPage: (page: number) => void;
}

export type PrintLayoutEmits = Record<string, never>;

export type PrintLayoutModels = Record<string, never>;

export interface PrintLayoutType {
  props: PrintLayoutProps;
  emits: PrintLayoutEmits;
  models: PrintLayoutModels;
}
