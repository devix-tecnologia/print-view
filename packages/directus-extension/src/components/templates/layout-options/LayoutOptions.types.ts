/**
 * LayoutOptions — tipos do componente.
 *
 * O padrão storytype pede o contrato num arquivo próprio: quem for usar o
 * componente lê as props aqui, sem abrir o `.vue`.
 */
import type {
  IPrintSettings,
  ISheetOptions,
} from '@devix-tecnologia/print-view-contract';

export interface LayoutOptionsProps {
  ready: boolean;
  collection: string;
  options: ISheetOptions;
  settings: IPrintSettings | null;
  setOption: <K extends keyof ISheetOptions>(
    key: K,
    value: ISheetOptions[K]
  ) => void;
}

export type LayoutOptionsEmits = Record<string, never>;

export type LayoutOptionsModels = Record<string, never>;

export interface LayoutOptionsType {
  props: LayoutOptionsProps;
  emits: LayoutOptionsEmits;
  models: LayoutOptionsModels;
}
