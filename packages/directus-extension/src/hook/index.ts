import { defineHook } from '@directus/extensions-sdk';
import { setupPrintSettings } from './setup-print-settings.js';

const LOG_PREFIX = '[print][setup]';
const EXTENSION_NAME = 'print';

/** Boot, server start, install and reload: the collection exists whichever comes first. */
export default defineHook(({ action, init }, context) => {
  const { services, logger, database, getSchema } = context;
  const setupContext = { database, getSchema, logger, services };

  logger.info(`${LOG_PREFIX} hook registered, waiting for events...`);

  init('routes.after', async () => {
    await setupPrintSettings(setupContext);
  });

  action('server.start', async () => {
    await setupPrintSettings(setupContext);
  });

  action(
    'extensions.install',
    async ({ extension }: { extension?: string }) => {
      if (extension?.includes(EXTENSION_NAME))
        await setupPrintSettings(setupContext);
    }
  );

  action('extensions.reload', async () => {
    await setupPrintSettings(setupContext);
  });
});
