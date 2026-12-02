// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';

vi.mock('@directus/extensions-sdk', () => ({
  defineModule: (config: unknown) => config,
  useApi: () => ({ get: vi.fn() }),
  useCollection: () => ({
    info: { value: null },
    primaryKeyField: { value: null },
  }),
  useStores: () => ({
    useCollectionsStore: () => ({ getCollection: () => null }),
  }),
}));
vi.mock(
  '@storytype/components/composables/use-print-mode',
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    usePrintMode: () => ({
      printModeClass: '',
      isBlackAndWhite: false,
      setPrintMode: vi.fn(),
      print: vi.fn(),
    }),
  })
);

import module, { PRINT_MODULE_ID, SHEET_ROUTE_PATH } from './index.js';

describe('module print', () => {
  it('is hidden: it owns a route under /admin, not an entry in the module bar', () => {
    expect(module).toMatchObject({ id: PRINT_MODULE_ID, hidden: true });
    expect(PRINT_MODULE_ID).toBe('print');
  });

  it('serves /admin/print/sheet — the route the layout links to without a sheet_print_url', () => {
    const routes = (
      module as { routes: Array<{ path: string; props?: unknown }> }
    ).routes;
    expect(routes.map((r) => r.path)).toContain(SHEET_ROUTE_PATH);
    expect(SHEET_ROUTE_PATH).toBe('sheet');
  });

  it('hands the route query to the page as a prop, so the page needs no router', () => {
    const route = (
      module as {
        routes: Array<{ path: string; props: (r: unknown) => unknown }>;
      }
    ).routes.find((r) => r.path === SHEET_ROUTE_PATH)!;
    expect(route.props({ query: { collection: 'c', keys: '1' } })).toEqual({
      query: { collection: 'c', keys: '1' },
    });
  });
});
