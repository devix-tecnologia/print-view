import { createI18n } from 'vue-i18n';
import {
  DIRECTUS_MOCK_COMPONENTS,
  ROUTER_MOCK_COMPONENTS,
} from '../mocks/directus-mocks.js';
import { MESSAGES } from '../shared/messages.js';

/** The app's i18n, as the tests see it: the extension's messages under the requested locale. */
export function testI18n(locale: 'en-US' | 'pt-BR' = 'en-US') {
  return createI18n({
    legacy: false,
    locale,
    fallbackLocale: 'en-US',
    messages: MESSAGES,
  });
}

/**
 * The Directus app's global components do not exist in vitest. They come from
 * `src/mocks/directus-mocks.ts`, the same definitions Storybook registers, so a
 * story and a test can never disagree about what the app provides.
 */
export const APP_STUBS = {
  ...DIRECTUS_MOCK_COMPONENTS,
  ...ROUTER_MOCK_COMPONENTS,
};
