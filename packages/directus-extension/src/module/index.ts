import { defineModule } from '@directus/extensions-sdk';
import SheetPage from '../components/pages/sheet-page/SheetPage.vue';

/**
 * Must match `SHEET_ROUTE` in `layout/sheet-url.ts` (`/admin/print/sheet`).
 *
 * The bundle entry is named `print-sheet` because a bundle cannot have two
 * entries with the same name and the layout already took `print`; the name is
 * build-time metadata only — for an app extension the bundle exports the config
 * object itself, so the route comes from this `id`.
 */
export const PRINT_MODULE_ID = 'print';
export const SHEET_ROUTE_PATH = 'sheet';

/**
 * `hidden: true` registers the route under `/admin/print/...` without adding an
 * icon to the module bar: this is not a place someone navigates to, it is where
 * the Print layout sends a sheet. Inside `/admin` it is ordinary Vue — no
 * inline-script restriction from the Directus CSP, unlike an endpoint page.
 */
export default defineModule({
  id: PRINT_MODULE_ID,
  name: 'Print',
  icon: 'print',
  hidden: true,
  routes: [
    {
      name: 'print-sheet',
      path: SHEET_ROUTE_PATH,
      component: SheetPage,
      // The page takes the query as a prop instead of calling `useRoute()`:
      // one less coupling, and it mounts in a test without a router.
      props: (route: { query: Record<string, unknown> }) => ({
        query: route.query,
      }),
    },
  ],
});
