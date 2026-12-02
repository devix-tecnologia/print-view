// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, type Ref, ref } from 'vue';

const items = ref<Array<Record<string, unknown>>>([]);
const useItemsMock = vi.fn(() => ({
  items,
  loading: ref(false),
  error: ref(null),
  totalPages: ref(1),
  itemCount: ref(items.value.length),
  getItems: vi.fn(),
}));
const apiGet = vi.fn();
let knownCollections: string[] = ['print_settings'];
const collectionInfo = ref<Record<string, unknown> | null>({
  collection: 'badge',
  icon: 'qr_code_2',
  meta: {
    display_template: '{{code}} ({{status}})',
    preview_url: '/badge-print/{{code}}',
  },
});

vi.mock('@directus/extensions-sdk', () => ({
  defineLayout: (config: unknown) => config,
  useItems: (...args: unknown[]) => useItemsMock(...(args as [])),
  useApi: () => ({ get: apiGet }),
  useStores: () => ({
    useCollectionsStore: () => ({
      getCollection: (name: string) =>
        knownCollections.includes(name) ? { collection: name } : null,
    }),
  }),
  useCollection: () => ({
    info: collectionInfo,
    primaryKeyField: ref({ field: 'id' }),
  }),
  useSync: (
    props: Record<string, unknown>,
    key: string,
    emit: (...args: unknown[]) => void
  ) => {
    const r = ref(props[key]);
    return {
      get value() {
        return r.value;
      },
      set value(v) {
        r.value = v;
        emit(`update:${key}`, v);
      },
    };
  },
}));

import layout, { LAYOUT_ID } from './index.js';

type Setup = (
  props: Record<string, unknown>,
  ctx: { emit: ReturnType<typeof vi.fn> }
) => Record<string, unknown>;

const SETTINGS_ROW = {
  id: 9,
  collection: 'badge',
  item_print_url: '/badge-print/{{code}}',
  sheet_print_url:
    '/badge-print/sheet?codes={{keys}}&bleed={{bleed}}&copies={{copies}}&paper={{paper}}&mode={{mode}}',
  key_field: 'code',
  status_field: 'status',
  active_values: 'active,printed',
  item_download_url: '/badge-print/{{key}}?format=svg',
  card_image_url: '/badge-print/{{key}}?format=png',
  item_download_filename: 'qr-{{code}}.svg',
  bleed_mm: 3,
  max_items: 200,
  copies_max: 10,
};

async function runSetup(props: Record<string, unknown> = {}) {
  const emit = vi.fn();
  const state = (layout as unknown as { setup: Setup }).setup(
    {
      collection: 'badge',
      selection: [],
      layoutOptions: null,
      layoutQuery: null,
      filter: null,
      search: null,
      selectMode: false,
      showSelect: 'multiple',
      readonly: false,
      ...props,
    },
    { emit }
  );
  // settings load is async
  await Promise.resolve();
  await nextTick();
  await nextTick();
  return { state, emit };
}

const value = <T>(x: unknown): T => (x as Ref<T>).value;
type Query = Record<string, Ref<unknown>>;
const lastQuery = () =>
  (useItemsMock.mock.calls.at(-1) as unknown as [Ref<string>, Query])[1];

describe('layout print — setup', () => {
  beforeEach(() => {
    items.value = [
      { id: 'a', code: 'bd-1234', status: 'active' },
      { id: 'b', code: 'bd-1235', status: 'revoked' },
    ];
    useItemsMock.mockClear();
    apiGet.mockReset();
    apiGet.mockResolvedValue({ data: { data: [SETTINGS_ROW] } });
    knownCollections = ['print_settings'];
    vi.stubGlobal('open', vi.fn());
  });

  it('registers as "print" with the three slots', () => {
    expect(LAYOUT_ID).toBe('print');
    expect(layout).toMatchObject({ id: 'print', icon: 'print' });
    expect(Object.keys((layout as { slots: object }).slots).sort()).toEqual([
      'actions',
      'options',
      'sidebar',
    ]);
  });

  it('loads the print_settings row of the collection and becomes ready', async () => {
    const { state } = await runSetup();
    expect(apiGet).toHaveBeenCalledWith('/items/print_settings', {
      params: { filter: { collection: { _eq: 'badge' } }, limit: 1 },
    });
    expect(value<{ status: string }>(state.settingsState).status).toBe('ready');
    expect(value<string>(state.settingsEditUrl)).toBe(
      '/content/print_settings/9'
    );
  });

  it('asks useItems only for the fields the templates read, with the active filter by default', async () => {
    await runSetup();
    const q = lastQuery();
    expect(q.fields!.value).toEqual(['id', 'code', 'status']);
    expect(q.filter!.value).toEqual({
      status: { _in: ['active', 'printed'] },
    });
    expect(q.limit!.value).toBe(24);
    expect(q.sort!.value).toEqual(['code']);
  });

  it('the user filter joins with _and; turning "active only" off leaves only the user filter and emits the option', async () => {
    const userFilter = { holder: { _contains: 'x' } };
    const { state, emit } = await runSetup({ filter: userFilter });
    expect(lastQuery().filter!.value).toEqual({
      _and: [userFilter, { status: { _in: ['active', 'printed'] } }],
    });

    (state.setOption as (k: string, v: unknown) => void)('activeOnly', false);
    await nextTick();
    expect(lastQuery().filter!.value).toEqual(userFilter);
    expect(emit).toHaveBeenCalledWith(
      'update:layoutOptions',
      expect.objectContaining({ activeOnly: false })
    );
  });

  it('real art is off by default and only offered when the collection has a fragment', async () => {
    const { state } = await runSetup();
    expect(value<{ realArt: boolean }>(state.options).realArt).toBe(false);
    // even with the option on, no fragment URL means no art
    (state.setOption as (k: string, v: unknown) => void)('realArt', true);
    await nextTick();
    expect(
      (state.artUrlOf as (i: unknown) => string | null)(items.value[0])
    ).toBeNull();
  });

  it('with a fragment and the option on, each item gets its fragment URL', async () => {
    apiGet.mockImplementation(async (url: string) => {
      if (url === '/items/print_settings')
        return {
          data: {
            data: [
              {
                ...SETTINGS_ROW,
                item_fragment_url: '/frag/{{code}}',
              },
            ],
          },
        };
      return { data: { data: items.value } };
    });
    const { state } = await runSetup({ layoutOptions: { realArt: true } });

    expect(
      (state.artUrlOf as (i: unknown) => string | null)(items.value[0])
    ).toBe('/frag/bd-1234');
    expect(
      (state.artUrlOf as (i: unknown) => string | null)(items.value[1])
    ).toBe('/frag/bd-1235');
  });

  it('the footer stops repeating the key when the card text already prints it', async () => {
    // display template is `{{code}} ({{status}})` and the key field is code
    const { state } = await runSetup();
    expect(value<boolean>(state.showKeyInFooter)).toBe(false);

    (state.setOption as (k: string, v: unknown) => void)(
      'cardTemplate',
      '{{holder}}'
    );
    await nextTick();
    expect(value<boolean>(state.showKeyInFooter)).toBe(true);
  });

  it('card template: user option → print_settings → display template', async () => {
    const { state } = await runSetup();
    expect(value<string>(state.cardTemplate)).toBe('{{code}} ({{status}})');
    (state.setOption as (k: string, v: unknown) => void)(
      'cardTemplate',
      '{{holder}}'
    );
    await nextTick();
    expect(value<string>(state.cardTemplate)).toBe('{{holder}}');
    expect(lastQuery().fields!.value).toEqual([
      'id',
      'code',
      'status',
      'holder',
    ]);
  });

  it('per-item URLs come from the settings; the selected sheet maps pks → keys through sheet_print_url', async () => {
    const { state } = await runSetup({
      selection: ['b'],
      layoutOptions: { paper: 'a3', copies: 2 },
    });
    const item = items.value[0]!;
    expect((state.printUrlOf as (i: unknown) => string)(item)).toBe(
      '/badge-print/bd-1234'
    );
    expect((state.downloadOf as (i: unknown) => unknown)(item)).toEqual({
      href: '/badge-print/bd-1234?format=svg',
      filename: 'qr-bd-1234.svg',
    });
    expect(
      (state.isActive as (i: unknown) => boolean | null)(items.value[1])
    ).toBe(false);
    expect(
      (state.statusOf as (i: unknown) => string | null)(items.value[1])
    ).toBe('revoked');
    expect(value<string[]>(state.selectedKeys)).toEqual(['bd-1235']);
    expect(value<string>(state.sheetUrlSelected)).toBe(
      '/badge-print/sheet?codes=bd-1235&bleed=3&copies=2&paper=a3&mode='
    );
  });

  it('"print all" fetches every key of the filter and opens the sheet in the tab opened on the click', async () => {
    const tab = { location: { href: '' }, opener: {}, close: vi.fn() };
    vi.stubGlobal(
      'open',
      vi.fn(() => tab)
    );
    apiGet.mockImplementation(async (url: string) =>
      url === '/items/print_settings'
        ? { data: { data: [SETTINGS_ROW] } }
        : {
            data: {
              data: [{ code: 'bd-1234' }],
              meta: { filter_count: 300 },
            },
          }
    );
    const { state } = await runSetup();

    await (state.printAll as () => Promise<void>)();

    expect(apiGet).toHaveBeenLastCalledWith('/items/badge', {
      params: expect.objectContaining({
        fields: ['code'],
        limit: 200,
        filter: { status: { _in: ['active', 'printed'] } },
      }),
    });
    expect(tab.location.href).toBe(
      '/badge-print/sheet?codes=bd-1234&bleed=3&copies=1&paper=a4&mode='
    );
    expect(
      value<{ max: number; total: number } | null>(state.printAllTruncated)
    ).toEqual({ max: 200, total: 300 });
  });

  it('toggleSelection emits update:selection adding and removing pks', async () => {
    const { state, emit } = await runSetup({ selection: ['a'] });
    const toggle = state.toggleSelection as (id: string) => void;
    toggle('b');
    expect(emit).toHaveBeenLastCalledWith('update:selection', ['a', 'b']);
    toggle('a');
    expect(emit).toHaveBeenLastCalledWith('update:selection', ['b']);
  });

  it('without a row → unconfigured; without the collection → not-installed; 403 → forbidden', async () => {
    apiGet.mockResolvedValue({ data: { data: [] } });
    expect(
      value<{ status: string }>((await runSetup()).state.settingsState).status
    ).toBe('unconfigured');

    knownCollections = [];
    expect(
      value<{ status: string }>((await runSetup()).state.settingsState).status
    ).toBe('not-installed');

    knownCollections = ['print_settings'];
    apiGet.mockRejectedValue({ response: { status: 403 } });
    const { state } = await runSetup();
    expect(value<{ status: string }>(state.settingsState).status).toBe(
      'forbidden'
    );
    // not ready: no sheet, cards fall back to the pk
    expect(value<string | null>(state.sheetUrlSelected)).toBeNull();
    expect(lastQuery().fields!.value).toEqual(['id']);
  });
});
