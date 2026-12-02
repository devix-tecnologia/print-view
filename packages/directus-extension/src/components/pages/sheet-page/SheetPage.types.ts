/**
 * SheetPage — tipos do componente.
 *
 * O padrão storytype pede o contrato num arquivo próprio: quem for usar o
 * componente lê as props aqui, sem abrir o `.vue`.
 */
export interface SheetPageProps {
  /** The route query, handed over by the module's route record. */
  query: Record<string, unknown>;
}

export type SheetPageEmits = Record<string, never>;

export type SheetPageModels = Record<string, never>;

export interface SheetPageType {
  props: SheetPageProps;
  emits: SheetPageEmits;
  models: SheetPageModels;
}
