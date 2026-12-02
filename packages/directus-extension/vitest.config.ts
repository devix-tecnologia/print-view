import vue from '@vitejs/plugin-vue';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    // Hook/contract tests run in node; Vue tests ask for jsdom with a
    // `// @vitest-environment jsdom` docblock.
    environment: 'node',
    // configDefaults keeps node_modules/.git — setting `exclude` REPLACES the
    // whole default array, it does not merge.
    exclude: [...configDefaults.exclude, '**/dist/**', '**/build/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'src/**/*.test.ts',
        'src/**/index.ts',
        'dist/**',
        'node_modules/**',
      ],
    },
  },
});
