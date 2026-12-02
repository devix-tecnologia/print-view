import { PRINT_SETTINGS_DEFAULTS } from '@devix-tecnologia/print-view-contract';
import { describe, expect, it, vi } from 'vitest';
import { loadPrintSettings } from './use-print-settings.js';

const store = (has: boolean) => ({
  getCollection: () => (has ? { collection: 'print_settings' } : null),
});

describe('loadPrintSettings — one of five states, never a throw', () => {
  it('ready with the normalized row', async () => {
    const get = vi.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: 3,
            collection: 'badge',
            item_print_url: '/x/{{id}}',
            bleed_mm: null,
          },
        ],
      },
    });
    const state = await loadPrintSettings({ get }, store(true), 'badge');
    expect(get).toHaveBeenCalledWith('/items/print_settings', {
      params: { filter: { collection: { _eq: 'badge' } }, limit: 1 },
    });
    expect(state).toEqual({
      status: 'ready',
      id: 3,
      settings: expect.objectContaining({
        collection: 'badge',
        item_print_url: '/x/{{id}}',
        bleed_mm: PRINT_SETTINGS_DEFAULTS.bleed_mm,
      }),
    });
  });

  it('unconfigured when there is no row', async () => {
    const get = vi.fn().mockResolvedValue({ data: { data: [] } });
    expect(await loadPrintSettings({ get }, store(true), 'c')).toEqual({
      status: 'unconfigured',
    });
  });

  it('not-installed when the app does not know the collection', async () => {
    const get = vi.fn();
    expect(await loadPrintSettings({ get }, store(false), 'c')).toEqual({
      status: 'not-installed',
    });
    expect(get).not.toHaveBeenCalled();
  });

  it('forbidden on 403, error otherwise', async () => {
    const forbidden = vi.fn().mockRejectedValue({ response: { status: 403 } });
    expect(
      await loadPrintSettings({ get: forbidden }, store(true), 'c')
    ).toEqual({ status: 'forbidden' });

    const broken = vi.fn().mockRejectedValue(new Error('network'));
    expect(await loadPrintSettings({ get: broken }, store(true), 'c')).toEqual({
      status: 'error',
      message: 'network',
    });
  });
});
