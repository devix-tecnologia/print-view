export function generateMockData() {
  return {
    props: {
      ready: true,
      selectedCount: 0,
      sheetUrlSelected: null as string | null,
      itemCount: 4,
      printAllBusy: false,
      printSelected: () => {},
      printAll: () => {},
    },
    models: {},
    emits: {},
  };
}
