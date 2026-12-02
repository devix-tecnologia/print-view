/**
 * LayoutSidebar — tipos do componente.
 *
 * O padrão storytype pede o contrato num arquivo próprio: quem for usar o
 * componente lê as props aqui, sem abrir o `.vue`.
 */
import type { PrintSettingsState } from '../../../layout/use-print-settings.js';

export interface LayoutSidebarProps {
  settingsState: PrintSettingsState;
  settingsEditUrl: string;
}

export type LayoutSidebarEmits = Record<string, never>;

export type LayoutSidebarModels = Record<string, never>;

export interface LayoutSidebarType {
  props: LayoutSidebarProps;
  emits: LayoutSidebarEmits;
  models: LayoutSidebarModels;
}
