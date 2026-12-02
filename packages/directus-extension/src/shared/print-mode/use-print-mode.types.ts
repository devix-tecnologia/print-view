export type PrintMode = 'color' | 'bw';

export interface IUsePrintModeOptions {
  storageKey?: string;
}

export interface IUsePrintMode {
  readonly printMode: PrintMode;
  readonly isBlackAndWhite: boolean;
  readonly printModeClass: string;
  setPrintMode: (mode: PrintMode) => void;
  print: () => void;
}
