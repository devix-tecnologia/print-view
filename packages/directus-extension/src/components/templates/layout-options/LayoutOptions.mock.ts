import { normalizeSheetOptions } from '@devix-tecnologia/print-view-contract';
import { cardSettingsMock } from '../../molecules/print-card/PrintCard.mock.js';

export function generateMockData() {
  return {
    props: {
      ready: true,
      collection: 'badge',
      options: normalizeSheetOptions(null),
      settings: cardSettingsMock,
      setOption: () => {},
    },
    models: {},
    emits: {},
  };
}
