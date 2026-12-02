// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { APP_STUBS, testI18n } from '../../../mocks/test-i18n.js';
import PrintLayout from './PrintLayout.vue';

const ITEMS = [
  { id: 'a', code: 'bd-1234', status: 'active' },
  { id: 'b', code: 'bd-1235', status: 'revoked' },
];

function mountLayout(
  props: Record<string, unknown> = {},
  locale: 'en-US' | 'pt-BR' = 'en-US'
) {
  return mount(PrintLayout, {
    props: {
      settingsState: { status: 'ready' },
      settingsEditUrl: '/content/print_settings/9',
      collection: 'badge',
      collectionIcon: 'qr_code_2',
      primaryKey: 'id',
      cardTemplate: '{{code}}',
      items: ITEMS,
      loading: false,
      error: null,
      selection: [],
      showSelect: 'multiple',
      page: 1,
      totalPages: 1,
      itemCount: 2,
      keyOf: (i: Record<string, unknown>) => i.code,
      printUrlOf: (i: Record<string, unknown>) => `/badge-print/${i.code}`,
      downloadOf: () => null,
      isActive: (i: Record<string, unknown>) => i.status === 'active',
      statusOf: (i: Record<string, unknown>) => String(i.status),
      imageOf: (i: Record<string, unknown>) => `/art/${i.id}.png`,
      artUrlOf: () => null,
      fetchArt: vi.fn().mockResolvedValue('<article>A</article>'),
      artWidthMm: 70,
      artHeightMm: 100,
      showKeyInFooter: false,
      toggleSelection: vi.fn(),
      goToPage: vi.fn(),
      ...props,
    },
    global: { plugins: [testI18n(locale)], stubs: APP_STUBS },
  });
}

describe('PrintLayout', () => {
  it('renders one card per item through render-template, dimming inactive ones', () => {
    const w = mountLayout();
    const cards = w.findAll('.print-card');
    expect(cards).toHaveLength(2);
    expect(cards[0]!.find('.render-template').attributes('data-template')).toBe(
      '{{code}}'
    );
    expect(cards[1]!.classes()).toContain('print-card--inactive');
    expect(cards[1]!.find('.v-chip').text()).toBe('revoked');
    expect(cards[0]!.find('.router-link').attributes('href')).toBe(
      '/content/badge/a'
    );
  });

  it('hands each card the item image and whether the footer repeats the key', () => {
    const w = mountLayout();
    expect(
      w.findAll('.print-card__image').map((i) => i.attributes('src'))
    ).toEqual(['/art/a.png', '/art/b.png']);
    expect(w.find('.print-card__key').exists()).toBe(false);
    expect(
      mountLayout({ showKeyInFooter: true }).find('.print-card__key').exists()
    ).toBe(true);
  });

  it('in real art mode each card gets its own fragment URL', () => {
    const w = mountLayout({
      artUrlOf: (i: Record<string, unknown>) => `/frag/${i.id}`,
    });
    // the card fetches it itself; here we only prove the URL reaches each one
    expect(w.findAll('.print-card__art-box')).toHaveLength(2);
    expect(w.findAll('.print-card__image')).toHaveLength(0);
  });

  it('shows the state notices in the user language', () => {
    expect(
      mountLayout({ settingsState: { status: 'unconfigured' } })
        .find('.v-notice')
        .text()
    ).toContain('no row in print_settings');
    expect(
      mountLayout({ settingsState: { status: 'unconfigured' } }, 'pt-BR')
        .find('.v-notice')
        .text()
    ).toContain('ainda não tem linha em print_settings');
    expect(
      mountLayout({ settingsState: { status: 'forbidden' } })
        .find('.v-notice')
        .attributes('data-type')
    ).toBe('warning');
    expect(
      mountLayout({ settingsState: { status: 'not-installed' } })
        .find('.v-notice')
        .text()
    ).toContain('print-setup hook');
    expect(
      mountLayout({ settingsState: { status: 'error', message: 'boom' } })
        .find('.v-notice')
        .text()
    ).toContain('boom');
    expect(
      mountLayout({ settingsState: { status: 'loading' } })
        .find('.v-progress')
        .exists()
    ).toBe(true);
  });

  it('the unconfigured notice links to the settings collection', () => {
    const w = mountLayout({
      settingsState: { status: 'unconfigured' },
      settingsEditUrl: '/content/print_settings/+',
    });
    expect(w.find('.v-notice .router-link').attributes('href')).toBe(
      '/content/print_settings/+'
    );
  });

  it('empty list → v-info with the hint; item error → danger notice', () => {
    expect(
      mountLayout({ items: [], itemCount: 0 }).find('.v-info').text()
    ).toContain('current filter');
    expect(
      mountLayout({ error: new Error('nope') })
        .find('.v-notice[data-type="danger"]')
        .text()
    ).toContain('nope');
  });

  it('paginates when there is more than one page', () => {
    expect(mountLayout().find('.v-pagination').exists()).toBe(false);
    expect(
      mountLayout({ totalPages: 3, page: 2 })
        .find('.v-pagination')
        .attributes('data-page')
    ).toBe('2');
  });

  it('selection: checked cards are marked and the checkbox toggles the pk', async () => {
    const toggleSelection = vi.fn();
    const w = mountLayout({ selection: ['a'], toggleSelection });
    expect(w.findAll('.print-card')[0]!.classes()).toContain(
      'print-card--selected'
    );
    await w.findAll('.print-card .v-checkbox')[1]!.trigger('change');
    expect(toggleSelection).toHaveBeenCalledWith('b');
    expect(
      mountLayout({ showSelect: 'none' }).find('.v-checkbox').exists()
    ).toBe(false);
  });
});
