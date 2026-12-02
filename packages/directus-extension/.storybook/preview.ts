import { API_INJECT, STORES_INJECT } from '@directus/constants';
import type { Preview } from '@storybook/vue3-vite';
import { setup } from '@storybook/vue3-vite';
import { createI18n } from 'vue-i18n';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
  createMockApi,
  createMockStores,
  directusThemeTokens,
  mockComponentsStyles,
  registerDirectusMockComponents,
} from '../src/mocks/directus-mocks';
import {
  PRINTABLE_KINDS,
  printableApiRoutes,
} from '../src/mocks/printable-mocks';
import { MESSAGES } from '../src/shared/messages';

/**
 * The app's i18n, at module scope so the toolbar can switch it. The components
 * use `useI18n({ useScope: 'local' })`, which inherits this locale — so the
 * toolbar is a real check of the pt-BR side, not a separate wiring.
 */
const i18n = createI18n({
  legacy: false,
  locale: 'en-US',
  fallbackLocale: 'en-US',
  messages: MESSAGES,
});

/**
 * Also at module scope. Storybook builds a fresh app per story, and a router
 * per story would register itself with the Vue Devtools extension every time.
 */
const router = createRouter({
  history: createMemoryHistory('/'),
  routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
});

/**
 * Everything the Directus app hands an extension, provided here instead:
 *
 * - the `v-*` globals, from the same mocks the tests use;
 * - the api client and the stores, under the app's own injection keys
 *   (`API_INJECT`/`STORES_INJECT`), which is what `useApi()`/`useStores()` read;
 * - the global i18n, without which a local `useScope` throws;
 * - a router, so `router-link` resolves.
 */
setup((app) => {
  registerDirectusMockComponents(app);

  app.provide(API_INJECT, createMockApi({ routes: printableApiRoutes() }));
  app.provide(
    STORES_INJECT,
    createMockStores([
      { collection: 'print_settings' },
      // every printable kind, so `useCollection()` resolves each one
      ...PRINTABLE_KINDS.map((kind) => ({
        collection: kind.id,
        icon: 'print',
        meta: {
          display_template: kind.settings.card_template,
          preview_url: kind.settings.item_print_url,
        },
        fields: [
          { field: 'id', primaryKey: true },
          ...Object.keys(kind.items[0] ?? {})
            .filter((field) => field !== 'id')
            .map((field) => ({ field })),
        ],
      })),
    ])
  );

  app.use(i18n);
  app.use(router);

  const style = document.createElement('style');
  style.textContent = `${directusThemeTokens}\n${mockComponentsStyles}`;
  document.head.append(style);
});

const preview: Preview = {
  globalTypes: {
    locale: {
      description: 'Locale of the Directus app',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'en-US', title: 'English' },
          { value: 'pt-BR', title: 'Português' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: 'en-US' },
  decorators: [
    (story, context) => {
      i18n.global.locale.value =
        (context.globals.locale as 'en-US' | 'pt-BR') ?? 'en-US';
      return story();
    },
  ],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    docs: { toc: true },
    /*
     * By title, so the numeric prefix of each Atomic Design level does what it
     * exists for: molecules before templates before pages. Without this the
     * sidebar follows the order the story files happened to load.
     */
    options: { storySort: { method: 'alphabetical' } },
  },
};

export default preview;
