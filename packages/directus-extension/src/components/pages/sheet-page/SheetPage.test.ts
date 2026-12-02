// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

const apiGet = vi.fn();
let knownCollections: string[] = ['print_settings'];
const setPrintMode = vi.fn();
let printModeClass = '';

vi.mock('@directus/extensions-sdk', () => ({
  defineModule: (config: unknown) => config,
  useApi: () => ({ get: apiGet }),
  useCollection: () => ({
    info: ref({
      collection: 'print_demo',
      meta: { preview_url: '/items/print_demo/{{id}}' },
    }),
    primaryKeyField: ref({ field: 'id' }),
  }),
  useStores: () => ({
    useCollectionsStore: () => ({
      getCollection: (name: string) =>
        knownCollections.includes(name)
          ? {
              collection: name,
              meta: { preview_url: '/items/print_demo/{{id}}' },
            }
          : null,
    }),
  }),
}));

vi.mock('../../../shared/print-mode/index.js', () => ({
  usePrintMode: () => ({
    get printModeClass() {
      return printModeClass;
    },
    get isBlackAndWhite() {
      return printModeClass !== '';
    },
    setPrintMode,
    print: vi.fn(),
  }),
}));

import { APP_STUBS, testI18n } from '../../../mocks/test-i18n.js';
import SheetPage from './SheetPage.vue';

const SETTINGS_ROW = {
  id: 1,
  collection: 'print_demo',
  key_field: 'id',
  item_print_url: '/art/{{id}}?w={{width}}&h={{height}}&mode={{mode}}',
  item_width_mm: 70,
  item_height_mm: 100,
  bleed_mm: 3,
  crop_marks: true,
  card_template: '{{title}}',
};
const ITEMS = [
  { id: 1, title: 'Alpha' },
  { id: 2, title: 'Bravo' },
  { id: 3, title: 'Charlie' },
];

function mockApi(
  row: Record<string, unknown> | null = SETTINGS_ROW,
  items = ITEMS
) {
  apiGet.mockImplementation(async (url: string) => {
    if (url === '/items/print_settings')
      return { data: { data: row ? [row] : [] } };
    if (url === '/items/print_demo') return { data: { data: items } };
    // a fragment is CSS plus markup, which is what the dedupe has to split
    return {
      data: '<style>.frag{color:red}</style><article class="frag">fragment</article>',
    };
  });
}

async function mountPage(
  query: Record<string, unknown> = {},
  locale: 'en-US' | 'pt-BR' = 'en-US'
) {
  const wrapper = mount(SheetPage, {
    props: {
      query: {
        collection: 'print_demo',
        keys: '1,2,3',
        paper: 'a4',
        copies: '1',
        bleed: '3',
        mode: '',
        ...query,
      },
    },
    global: { plugins: [testI18n(locale)], stubs: APP_STUBS },
  });
  await flushPromises();
  await flushPromises();
  return wrapper;
}

describe('SheetPage — the composed sheet (strategy b)', () => {
  beforeEach(() => {
    apiGet.mockReset();
    knownCollections = ['print_settings'];
    printModeClass = '';
    setPrintMode.mockClear();
    mockApi();
  });

  it('asks the items by the key field of the settings, only the fields the templates read', async () => {
    await mountPage();
    expect(apiGet).toHaveBeenCalledWith('/items/print_demo', {
      params: {
        fields: ['id'],
        filter: { id: { _in: ['1', '2', '3'] } },
        limit: -1,
      },
    });
  });

  it('lays 4 cells of 70×100+3+4 per A4 page, so 3 items are one page', async () => {
    const w = await mountPage();
    expect(w.findAll('.print-page')).toHaveLength(1);
    expect(w.findAll('.print-cell')).toHaveLength(3);
    expect(w.find('style').text()).toContain(
      '@page { size: 210mm 297mm; margin: 0mm; }'
    );
    expect(w.find('style').text()).toContain(
      'grid-template-columns:repeat(2,84mm)'
    );
  });

  it('breaks into pages and repeats each item for the copies asked', async () => {
    const w = await mountPage({ copies: '2' });
    // 3 items × 2 copies = 6 cells, 4 per page
    expect(w.findAll('.print-cell')).toHaveLength(6);
    expect(w.findAll('.print-page')).toHaveLength(2);
  });

  it('prints in the order of the keys, not the order the API answered', async () => {
    const w = await mountPage({ keys: '3,1,2' });
    const srcs = w
      .findAll('.print-cell__frame')
      .map((f) => f.attributes('src'));
    expect(srcs).toEqual([
      '/art/3?w=70&h=100&mode=',
      '/art/1?w=70&h=100&mode=',
      '/art/2?w=70&h=100&mode=',
    ]);
  });

  it('a frame cell carries the crop marks of the geometry; without crop marks it does not', async () => {
    const w = await mountPage();
    expect(
      w.findAll('.print-cell')[0]!.findAll('.print-cell__mark')
    ).toHaveLength(4);

    mockApi({ ...SETTINGS_ROW, crop_marks: false });
    const plain = await mountPage();
    expect(plain.findAll('.print-cell__mark')).toHaveLength(0);
    expect(plain.find('style').text()).toContain(
      'grid-template-columns:repeat(2,76mm)'
    );
  });

  it('a collection with a fragment inlines it once per URL — one document, not N frames', async () => {
    mockApi({ ...SETTINGS_ROW, item_fragment_url: '/frag/{{id}}' });
    const w = await mountPage({ copies: '2' });

    expect(w.findAll('.print-cell__frame')).toHaveLength(0);
    expect(w.findAll('.frag')).toHaveLength(6);
    // the fragment's stylesheet is lifted out of the cells and adopted once,
    // instead of one copy per cell (the page's own <style> stays: it is the
    // paper and the grid)
    expect(w.findAll('.print-cell style')).toHaveLength(0);
    expect(
      document.head.querySelectorAll('[data-print-fragment-css]')
    ).toHaveLength(1);
    // 3 distinct URLs fetched, even with 2 copies of each
    const fragmentCalls = apiGet.mock.calls.filter(([url]) =>
      String(url).startsWith('/frag/')
    );
    expect(fragmentCalls.map(([url]) => url)).toEqual([
      '/frag/1',
      '/frag/2',
      '/frag/3',
    ]);
  });

  it('falls back to the collection preview_url when the settings have no item URL', async () => {
    mockApi({ ...SETTINGS_ROW, item_print_url: null });
    const w = await mountPage();
    expect(w.find('.print-cell__frame').attributes('src')).toBe(
      '/items/print_demo/1'
    );
  });

  it('an item with nothing printable leaves an explained empty cell, not a blank one', async () => {
    mockApi({ ...SETTINGS_ROW, item_print_url: '/art/{{missing}}' });
    const w = await mountPage();
    expect(w.findAll('.print-cell__empty')).toHaveLength(3);
    expect(w.find('.print-cell__empty').text()).not.toBe('');
  });

  it('the mode of the query reaches the item URL and the black-and-white class', async () => {
    printModeClass = 'print-view-bw';
    const w = await mountPage({ mode: 'bw' });
    expect(setPrintMode).toHaveBeenCalledWith('bw');
    expect(w.find('.print-cell__frame').attributes('src')).toBe(
      '/art/1?w=70&h=100&mode=bw'
    );
    expect(w.find('.print-sheet-page').classes()).toContain('print-view-bw');
  });

  it('the toolbar shows what is being printed and disappears when printing', async () => {
    const w = await mountPage();
    expect(w.find('.print-toolbar').text()).toContain('3 items');
    expect(w.find('.print-toolbar').text()).toContain('1 pages');
    expect(w.find('.print-toolbar').text()).toContain('A4');
    expect(w.find('style').text()).toContain(
      '@media print{.print-toolbar{display:none!important}}'
    );
  });

  it('an invalid query says so instead of fetching', async () => {
    const w = await mountPage({ keys: '' });
    expect(apiGet).not.toHaveBeenCalled();
    expect(w.find('.v-notice').text()).toContain('No items to print');
    expect(w.findAll('.print-page')).toHaveLength(0);
  });

  it('surfaces the settings states: unconfigured, forbidden and not installed', async () => {
    mockApi(null);
    expect((await mountPage()).find('.v-notice').text()).toContain(
      'no row in print_settings'
    );

    apiGet.mockRejectedValue({ response: { status: 403 } });
    expect((await mountPage()).find('.v-notice').text()).toContain(
      'cannot read print_settings'
    );

    knownCollections = [];
    expect((await mountPage()).find('.v-notice').text()).toContain(
      'print-setup hook'
    );
  });

  it('a cell that does not fit the paper is an error, not a broken sheet', async () => {
    mockApi({ ...SETTINGS_ROW, item_width_mm: 400 });
    const w = await mountPage();
    expect(w.find('.v-notice').text()).toContain('does not fit');
    expect(w.findAll('.print-page')).toHaveLength(0);
  });

  it('speaks the user language', async () => {
    const w = await mountPage({}, 'pt-BR');
    expect(w.find('.print-toolbar').text()).toContain('itens');
  });
});
