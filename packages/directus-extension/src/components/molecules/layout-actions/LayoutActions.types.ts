/**
 * LayoutActions — tipos do componente.
 *
 * O padrão storytype pede o contrato num arquivo próprio: quem for usar o
 * componente lê as props aqui, sem abrir o `.vue`.
 */
export interface LayoutActionsProps {
  ready: boolean;
  selectedCount: number;
  sheetUrlSelected: string | null;
  itemCount: number | null;
  printAllBusy: boolean;
  printSelected: () => void;
  printAll: () => void | Promise<void>;
}

export type LayoutActionsEmits = Record<string, never>;

export type LayoutActionsModels = Record<string, never>;

export interface LayoutActionsType {
  props: LayoutActionsProps;
  emits: LayoutActionsEmits;
  models: LayoutActionsModels;
}
