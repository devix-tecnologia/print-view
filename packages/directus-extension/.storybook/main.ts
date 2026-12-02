import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/vue3-vite';
import vue from '@vitejs/plugin-vue';

function absolute(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts'],
  addons: [absolute('@storybook/addon-docs')],
  framework: { name: absolute('@storybook/vue3-vite'), options: {} },
  core: { disableTelemetry: true },
  async viteFinal(config) {
    config.plugins = config.plugins ?? [];
    config.plugins.push(vue() as never);

    /*
     * Off with the devtools bridges of vue-router and vue-i18n. Storybook
     * creates one app per story, each plugin registers itself with the Vue
     * Devtools extension on install, and the extension chokes on the repeat
     * ("Cannot read properties of undefined (reading 'app')") — its own error,
     * twice per story, in the console we ask people to read.
     */
    config.define = {
      ...config.define,
      __VUE_PROD_DEVTOOLS__: false,
      __INTLIFY_PROD_DEVTOOLS__: false,
    };

    return config;
  },
};

export default config;
