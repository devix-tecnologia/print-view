import {
  type ContextoDaExtensao,
  ProvisionadorDeColecoes,
} from '@devix-tecnologia/directus-schema-sdk';
import { PRINT_SETTINGS_COLLECTION } from '@devix-tecnologia/print-view-contract';
import { printSettingsTarget } from './collection-schema.js';

const LOG_PREFIX = '[print][setup]';

/**
 * Provisions `print_settings` — idempotent, never throws. Permissions are NOT created here:
 * who reads the settings is each deployment's decision (README).
 */
export async function setupPrintSettings<S, K>(
  context: ContextoDaExtensao<S, K>
): Promise<void> {
  const { relatorios } = await ProvisionadorDeColecoes.paraExtensao(
    context,
    [printSettingsTarget],
    LOG_PREFIX
  ).provisionar();
  const created = relatorios[PRINT_SETTINGS_COLLECTION]?.plano.some(
    (mudanca) => mudanca.tipo === 'criarColecao'
  );
  if (created)
    context.logger.info(
      `${LOG_PREFIX} collection "${PRINT_SETTINGS_COLLECTION}" created. Add one row per collection to print, and grant read access to the roles that print.`
    );
}
