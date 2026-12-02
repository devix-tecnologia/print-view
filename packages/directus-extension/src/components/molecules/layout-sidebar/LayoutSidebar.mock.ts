import { normalizePrintSettings } from '@devix-tecnologia/print-view-contract';
import { cardSettingsMock } from '../print-card/PrintCard.mock.js';

export function generateMockData() {
  return {
    props: {
      settingsState: {
        status: 'ready' as const,
        id: 9,
        settings: cardSettingsMock,
      },
      settingsEditUrl: '/content/print_settings/9',
    },
    models: {},
    emits: {},
  };
}

/** A collection whose own endpoint renders the sheet (strategy a). */
export const serverSheetSettingsMock = normalizePrintSettings(
  { sheet_print_url: '/badges/sheet?codes={{keys}}', bleed_mm: 0 },
  'badge'
);
