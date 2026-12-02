// @vitest-environment jsdom

import { normalizePrintSettings } from '@devix-tecnologia/print-view-contract';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { APP_STUBS, testI18n } from '../../../mocks/test-i18n.js';
import LayoutSidebar from './LayoutSidebar.vue';

describe('LayoutSidebar', () => {
  it('summarises the configuration and links to the row', () => {
    const w = mount(LayoutSidebar, {
      props: {
        settingsState: {
          status: 'ready',
          id: 9,
          settings: normalizePrintSettings(
            { bleed_mm: 3, sheet_print_url: '/f' },
            'c'
          ),
        },
        settingsEditUrl: '/content/print_settings/9',
      },
      global: { plugins: [testI18n()], stubs: APP_STUBS },
    });
    expect(w.find('.sidebar-detail').attributes('data-title')).toBe(
      'Print settings'
    );
    expect(w.text()).toContain('70 × 100 mm');
    expect(w.text()).toContain('3 mm');
    expect(w.text()).toContain('by the collection endpoint');
    expect(w.find('.router-link').attributes('href')).toBe(
      '/content/print_settings/9'
    );
  });

  it('renders nothing when not ready', () => {
    const w = mount(LayoutSidebar, {
      props: {
        settingsState: { status: 'loading' },
        settingsEditUrl: '/content/print_settings/+',
      },
      global: { plugins: [testI18n()], stubs: APP_STUBS },
    });
    expect(w.text()).toBe('');
  });
});
