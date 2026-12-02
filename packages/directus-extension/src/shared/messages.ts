/**
 * The extension's own translations. Not in `directus_translations`: that table
 * depends on data in the project's database, which would break a fresh install.
 * `useI18n({ useScope: 'local', messages: MESSAGES })` inherits the app locale
 * and falls back to the root when a key is missing.
 */
export const MESSAGES = {
  'en-US': {
    layoutName: 'Print',
    loadingSettings: 'Loading print settings…',
    loadingItems: 'Loading…',
    notInstalled:
      'The print_settings collection is not available to you. Either your role cannot read it, or it does not exist yet — the print-setup hook of this extension creates it on boot.',
    unconfigured:
      'This collection has no row in print_settings yet. Add one (collection, item print URL, sizes) to print from here.',
    forbidden:
      'Your role cannot read print_settings. Ask an administrator to grant read access.',
    settingsError: 'Could not load the print settings: {message}',
    itemsError: 'Could not load the items: {message}',
    noItems: 'No items',
    noItemsHint:
      'Nothing matches the current filter. Change the filter or turn off "active only" in the layout options.',
    cardUnprintable: 'Nothing printable for this item.',
    printItem: 'Print this item',
    downloadItem: 'Download',
    openItem: 'Open item',
    printSelected: 'Print selected ({count})',
    printSelectedTitle: 'Sheet with the selected items only',
    printAll: 'Print all',
    printAllTitle: 'Sheet with every item of the current filter',
    printAllTruncated:
      'Only the first {max} items go to the sheet ({total} match the filter).',
    printAllFailed: 'Could not collect the items to print: {message}',
    optionPaper: 'Paper',
    paperA4: 'A4',
    paperA3: 'A3',
    paperCustom: 'Custom',
    optionPaperWidth: 'Paper width (mm)',
    optionPaperHeight: 'Paper height (mm)',
    optionCopies: 'Copies of each item',
    optionBleed: 'Bleed of {bleed}mm (guillotine)',
    optionBleedHint:
      'Turn off for a contour die cut: the art keeps its corners and the marks move to its edge.',
    optionPerPage: '{count} per page ({columns} × {rows})',
    optionPerPageTooSmall: 'The item does not fit this paper.',
    optionMode: 'Print mode',
    modeAuto: 'Browser preference',
    modeColor: 'Colour',
    modeBw: 'Black and white',
    optionActiveOnly: 'Active only ({values})',
    optionRealArt: 'Draw the real art on each card',
    optionRealArtHint:
      'Each card shows what will be printed, at one request per card. Off by default because a list is paged and filtered often.',
    optionCardTemplate: 'Card text',
    optionCardTemplateHint: "Empty: the collection's display template.",
    sidebarTitle: 'Print settings',
    sidebarItemSize: 'Item',
    sidebarBleed: 'Bleed',
    sidebarNoBleed: 'none',
    sidebarSheet: 'Sheet',
    sidebarSheetServer: 'by the collection endpoint',
    sidebarSheetComposed: 'composed here',
    sidebarEdit: 'Edit settings',
    sheetTitle: 'Print sheet',
    sheetMeta: '{count} items · {pages} pages · {paper}',
    sheetLoading: 'Loading items…',
    sheetError: 'Could not build the sheet: {message}',
    sheetNoKeys: 'No items to print. Open this page from the Print layout.',
    sheetBadPaper: 'unknown paper size in the address',
    sheetCellEmpty: 'This collection has no printable URL for this item.',
    print: 'Print',
  },
  'pt-BR': {
    layoutName: 'Impressão',
    loadingSettings: 'Carregando configurações de impressão…',
    loadingItems: 'Carregando…',
    notInstalled:
      'A coleção print_settings não está disponível para você. Ou seu papel não pode lê-la, ou ela ainda não existe — o hook print-setup desta extensão a cria no boot.',
    unconfigured:
      'Esta coleção ainda não tem linha em print_settings. Crie uma (coleção, URL de impressão do item, tamanhos) para imprimir daqui.',
    forbidden:
      'Seu papel não pode ler print_settings. Peça a um administrador a permissão de leitura.',
    settingsError:
      'Não foi possível carregar as configurações de impressão: {message}',
    itemsError: 'Não foi possível carregar os itens: {message}',
    noItems: 'Nenhum item',
    noItemsHint:
      'Nada corresponde ao filtro atual. Mude o filtro ou desligue "só ativos" nas opções do layout.',
    cardUnprintable: 'Nada imprimível para este item.',
    printItem: 'Imprimir este item',
    downloadItem: 'Baixar',
    openItem: 'Abrir item',
    printSelected: 'Imprimir selecionados ({count})',
    printSelectedTitle: 'Folha só com os itens marcados',
    printAll: 'Imprimir todos',
    printAllTitle: 'Folha com todos os itens do filtro atual',
    printAllTruncated:
      'Só os primeiros {max} itens vão para a folha ({total} correspondem ao filtro).',
    printAllFailed: 'Não foi possível reunir os itens para imprimir: {message}',
    optionPaper: 'Folha',
    paperA4: 'A4',
    paperA3: 'A3',
    paperCustom: 'Personalizada',
    optionPaperWidth: 'Largura da folha (mm)',
    optionPaperHeight: 'Altura da folha (mm)',
    optionCopies: 'Cópias de cada item',
    optionBleed: 'Sangria de {bleed}mm (guilhotina)',
    optionBleedHint:
      'Desligue para faca de contorno: a arte mantém os cantos e as marcas vão para a borda dela.',
    optionPerPage: '{count} por página ({columns} × {rows})',
    optionPerPageTooSmall: 'O item não cabe nesta folha.',
    optionMode: 'Modo de impressão',
    modeAuto: 'Preferência do navegador',
    modeColor: 'Colorido',
    modeBw: 'Preto e branco',
    optionActiveOnly: 'Só ativos ({values})',
    optionRealArt: 'Desenhar a arte real em cada cartão',
    optionRealArtHint:
      'Cada cartão mostra o que vai ser impresso, ao custo de uma requisição por cartão. Desligado por padrão porque a lista é paginada e filtrada com frequência.',
    optionCardTemplate: 'Texto do cartão',
    optionCardTemplateHint: 'Vazio: o display template da coleção.',
    sidebarTitle: 'Configuração de impressão',
    sidebarItemSize: 'Item',
    sidebarBleed: 'Sangria',
    sidebarNoBleed: 'nenhuma',
    sidebarSheet: 'Folha',
    sidebarSheetServer: 'pelo endpoint da coleção',
    sidebarSheetComposed: 'composta aqui',
    sidebarEdit: 'Editar configuração',
    sheetTitle: 'Folha de impressão',
    sheetMeta: '{count} itens · {pages} páginas · {paper}',
    sheetLoading: 'Carregando itens…',
    sheetError: 'Não foi possível montar a folha: {message}',
    sheetNoKeys:
      'Nenhum item para imprimir. Abra esta página a partir do layout Impressão.',
    sheetBadPaper: 'tamanho de folha desconhecido no endereço',
    sheetCellEmpty: 'Esta coleção não tem URL imprimível para este item.',
    print: 'Imprimir',
  },
} as const;

export type MessageKey = keyof (typeof MESSAGES)['en-US'];
