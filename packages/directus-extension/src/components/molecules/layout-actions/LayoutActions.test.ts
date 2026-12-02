// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { APP_STUBS, testI18n } from '../../../mocks/test-i18n.js';
import LayoutActions from './LayoutActions.vue';

function mountActions(
  props: Record<string, unknown> = {},
  locale: 'en-US' | 'pt-BR' = 'en-US'
) {
  return mount(LayoutActions, {
    props: {
      ready: true,
      selectedCount: 0,
      sheetUrlSelected: null,
      itemCount: 5,
      printAllBusy: false,
      printSelected: vi.fn(),
      printAll: vi.fn(),
      ...props,
    },
    global: { plugins: [testI18n(locale)], stubs: APP_STUBS },
  });
}

describe('LayoutActions', () => {
  it('"Print selected" is disabled without selection and shows the count with one', async () => {
    const none = mountActions();
    expect(none.findAll('.v-button')[0]!.attributes('disabled')).toBeDefined();
    expect(none.findAll('.v-button')[0]!.text()).toBe('Print selected (0)');

    const printSelected = vi.fn();
    const two = mountActions({
      printSelected,
      selectedCount: 2,
      sheetUrlSelected: '/f?codes=a,b',
    });
    const b = two.findAll('.v-button')[0]!;
    expect(b.attributes('disabled')).toBeUndefined();
    expect(b.text()).toBe('Print selected (2)');
    await b.trigger('click');
    expect(printSelected).toHaveBeenCalledOnce();
  });

  it('"Print all" calls printAll; disabled with an empty list, while busy, or when not ready', async () => {
    const printAll = vi.fn();
    const w = mountActions({ printAll });
    await w.findAll('.v-button')[1]!.trigger('click');
    expect(printAll).toHaveBeenCalledOnce();
    expect(
      mountActions({ itemCount: 0 })
        .findAll('.v-button')[1]!
        .attributes('disabled')
    ).toBeDefined();
    expect(
      mountActions({ printAllBusy: true })
        .findAll('.v-button')[1]!
        .attributes('disabled')
    ).toBeDefined();
    expect(mountActions({ ready: false }).findAll('.v-button')).toHaveLength(0);
  });

  it('speaks the user language', () => {
    expect(mountActions({}, 'pt-BR').findAll('.v-button')[1]!.text()).toBe(
      'Imprimir todos'
    );
  });
});
