import { computed, ref } from 'vue';
import type {
  IUsePrintMode,
  IUsePrintModeOptions,
  PrintMode,
} from './use-print-mode.types.js';

export const PRINT_MODE_STORAGE_KEY = 'print-view-print-mode';
export const PRINT_MODE_BW_CLASS = 'print-view-bw';

function readSavedMode(storageKey: string): PrintMode {
  try {
    return localStorage.getItem(storageKey) === 'bw' ? 'bw' : 'color';
  } catch {
    return 'color';
  }
}

function saveMode(storageKey: string, mode: PrintMode): void {
  try {
    localStorage.setItem(storageKey, mode);
  } catch {
    return;
  }
}

export function usePrintMode({
  storageKey = PRINT_MODE_STORAGE_KEY,
}: IUsePrintModeOptions = {}): IUsePrintMode {
  const mode = ref<PrintMode>(readSavedMode(storageKey));
  const isBlackAndWhite = computed(() => mode.value === 'bw');

  return {
    get printMode() {
      return mode.value;
    },
    get isBlackAndWhite() {
      return isBlackAndWhite.value;
    },
    get printModeClass() {
      return isBlackAndWhite.value ? PRINT_MODE_BW_CLASS : '';
    },
    setPrintMode(next: PrintMode) {
      mode.value = next;
      saveMode(storageKey, next);
    },
    print() {
      window.print();
    },
  };
}
