import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export default {
  bundle: {
    external: [
      '@directus/api',
      '@directus/extensions',
      '@directus/types',
      '@directus/extensions-sdk',
    ],
    noExternal: [
      '@devix-tecnologia/directus-schema-sdk',
      '@devix-tecnologia/print-view-contract',
      '@storytype/components',
    ],
    sourcemap: false,
  },
  plugins: [
    {
      name: 'suppress-this-warnings',
      onwarn(warning, warn) {
        if (
          warning.code === 'THIS_IS_UNDEFINED' &&
          warning.id?.includes('node_modules')
        )
          return;
        warn(warning);
      },
    },
    {
      buildEnd() {
        this.emitFile({
          fileName: 'package.json',
          source: readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8'),
          type: 'asset',
        });
      },
      name: 'copy-package-json',
    },
  ],
};
