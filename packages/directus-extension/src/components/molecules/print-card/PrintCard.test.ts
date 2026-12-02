// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { APP_STUBS, testI18n } from '../../../mocks/test-i18n.js';
import PrintCard from './PrintCard.vue';

const fetchArt = vi.fn();

function mountCard(
  props: Record<string, unknown> = {},
  locale: 'en-US' | 'pt-BR' = 'en-US'
) {
  return mount(PrintCard, {
    props: {
      item: { id: 'a', code: 'bd-1234', status: 'active' },
      collection: 'badge',
      icon: 'qr_code_2',
      template: '{{code}}',
      itemLink: '/content/badge/a',
      keyLabel: 'bd-1234',
      statusText: 'active',
      active: true,
      selected: false,
      selectable: true,
      imageUrl: null,
      artUrl: null,
      artWidthMm: 70,
      artHeightMm: 100,
      fetchArt,
      showKey: true,
      printUrl: '/badge-print/bd-1234',
      download: {
        href: '/badge-print/bd-1234?format=svg',
        filename: 'qr-bd-1234.svg',
      },
      toggle: vi.fn(),
      ...props,
    },
    global: { plugins: [testI18n(locale)], stubs: APP_STUBS },
  });
}

beforeEach(() => {
  fetchArt.mockReset();
  fetchArt.mockResolvedValue('<article class="a">Alpha</article>');
});

describe('PrintCard — the item, not the collection icon', () => {
  it('shows the collection icon when the collection has no image for the item', () => {
    const w = mountCard();
    expect(w.find('.print-card__icon').exists()).toBe(true);
    expect(w.find('.print-card__image').exists()).toBe(false);
  });

  it('shows the item image instead of the icon when the collection serves one', () => {
    const w = mountCard({ imageUrl: '/badge-print/bd-1234?format=png' });
    const img = w.find('.print-card__image');
    expect(img.attributes('src')).toBe('/badge-print/bd-1234?format=png');
    // decorative: the card text already names the item
    expect(img.attributes('alt')).toBe('');
    expect(img.attributes('loading')).toBe('lazy');
    expect(w.find('.print-card__icon').exists()).toBe(false);
  });

  it('an image that fails to load falls back to the icon, instead of a broken frame', async () => {
    const w = mountCard({ imageUrl: '/gone.png' });
    await w.find('.print-card__image').trigger('error');
    expect(w.find('.print-card__image').exists()).toBe(false);
    expect(w.find('.print-card__icon').exists()).toBe(true);
  });

  it('omits the footer key when the card text already prints it', () => {
    expect(mountCard().find('.print-card__key').text()).toBe('bd-1234');
    expect(
      mountCard({ showKey: false }).find('.print-card__key').exists()
    ).toBe(false);
  });
});

describe('PrintCard — real art mode', () => {
  it('fetches its own art as soon as it is on screen, once', async () => {
    mountCard({ artUrl: '/frag/1' });
    // no IntersectionObserver in jsdom: the card asks straight away
    await flushPromises();
    expect(fetchArt).toHaveBeenCalledExactlyOnceWith('/frag/1');
  });

  it('fetches when the option is turned on AFTER the card mounted', async () => {
    const w = mountCard({ artUrl: null });
    expect(fetchArt).not.toHaveBeenCalled();

    await w.setProps({ artUrl: '/frag/1' });
    // o box da arte só existe depois do re-render, então o watcher espera um tick
    await nextTick();
    await flushPromises();
    expect(fetchArt).toHaveBeenCalledExactlyOnceWith('/frag/1');
  });

  it('shows a placeholder while the art has not arrived, then the art itself', async () => {
    let resolve!: (value: string) => void;
    fetchArt.mockReturnValue(new Promise((r) => (resolve = r)));
    const ready = mountCard({ artUrl: '/frag/1' });
    expect(ready.find('.print-card__art-pending').exists()).toBe(true);
    expect(ready.find('.print-card__art').exists()).toBe(false);

    resolve('<style>.a{color:red}</style><article class="a">Alpha</article>');
    await flushPromises();
    expect(ready.find('.print-card__art-pending').exists()).toBe(false);
    const art = ready.find('.print-card__art');
    expect(art.exists()).toBe(true);
    expect(art.find('article.a').text()).toBe('Alpha');
    // the CSS was lifted out of the card and adopted once by the document
    expect(art.html()).not.toContain('<style');
    expect(
      document.head.querySelector('[data-storytype-print-fragment]')
        ?.textContent
    ).toBe('.a{color:red}');
    // the art declares its own size in mm; the card only shrinks it
    const style = (art.element as HTMLElement).style;
    expect(style.width).toBe('70mm');
    expect(style.height).toBe('100mm');
    // centred by the scaled width, not by a percentage of the unscaled one
    expect(style.left).toBe('0px');
    expect(style.transform).toMatch(/^scale\(/);
  });

  it('real art replaces the image and the icon — the card has one centre', async () => {
    const w = mountCard({ artUrl: '/frag/1', imageUrl: '/art/1.png' });
    await flushPromises();
    expect(w.find('.print-card__art').exists()).toBe(true);
    expect(w.find('.print-card__image').exists()).toBe(false);
    expect(w.find('.print-card__icon').exists()).toBe(false);
  });

  it('an art that comes back empty is the same answer as one that fails', async () => {
    fetchArt.mockResolvedValue('');
    const w = mountCard({ artUrl: '/frag/1', imageUrl: '/art/1.png' });
    await flushPromises();
    expect(w.find('.print-card__art').exists()).toBe(false);
    expect(w.find('.print-card__unprintable').exists()).toBe(true);
    expect(w.find('.print-card__print').exists()).toBe(false);
  });
});

describe('PrintCard — item that the collection cannot print', () => {
  it('says so and drops the print actions when the art is not there', async () => {
    fetchArt.mockRejectedValue(new Error('404'));
    const w = mountCard({ artUrl: '/frag/1', imageUrl: '/art/1.png' });
    await flushPromises();

    expect(w.find('.print-card__unprintable').exists()).toBe(true);
    expect(w.find('.print-card__unprintable').text()).not.toBe('');
    // links that answer 404 are worse than no links
    expect(w.find('.print-card__print').exists()).toBe(false);
    expect(w.find('.print-card__download').exists()).toBe(false);
    // and no thumbnail standing in: it would suggest the item prints
    expect(w.find('.print-card__image').exists()).toBe(false);
  });

  it('a missing thumbnail says nothing about printing — icon and actions stay', async () => {
    const w = mountCard({ artUrl: null, imageUrl: '/art/1.png' });
    await w.find('.print-card__image').trigger('error');

    expect(w.find('.print-card__unprintable').exists()).toBe(false);
    expect(w.find('.print-card__icon').exists()).toBe(true);
    expect(w.find('.print-card__print').exists()).toBe(true);
  });

  it('a collection that serves no art at all is NOT unprintable', () => {
    const w = mountCard({ artUrl: null, imageUrl: null });
    expect(w.find('.print-card__unprintable').exists()).toBe(false);
    expect(w.find('.print-card__icon').exists()).toBe(true);
    expect(w.find('.print-card__print').exists()).toBe(true);
  });
});

describe('PrintCard — the art is the label', () => {
  it('with the art showing, the card text gives way and the key moves to the footer', async () => {
    const w = mountCard({ artUrl: '/frag/1', showKey: false });
    await flushPromises();

    expect(w.find('.print-card__art').exists()).toBe(true);
    // the art already names the item; repeating it big below is noise
    expect(w.find('.print-card__text').exists()).toBe(false);
    expect(w.find('.print-card__key').text()).toBe('bd-1234');
  });

  it('while the art has not arrived the text stays, so the card is never anonymous', () => {
    fetchArt.mockReturnValue(new Promise(() => {}));
    const w = mountCard({ artUrl: '/frag/1', showKey: false });
    expect(w.find('.print-card__text').exists()).toBe(true);
  });
});

describe('PrintCard', () => {
  it('links print and download with the given URLs, in a new tab without opener', () => {
    const w = mountCard();
    const print = w.find('.print-card__print');
    expect(print.attributes('href')).toBe('/badge-print/bd-1234');
    expect(print.attributes('target')).toBe('_blank');
    expect(print.attributes('rel')).toContain('noopener');
    expect(print.attributes('title')).toBe('Print this item');
    const download = w.find('.print-card__download');
    expect(download.attributes('href')).toBe('/badge-print/bd-1234?format=svg');
    expect(download.attributes('download')).toBe('qr-bd-1234.svg');
  });

  it('omits print and download when the collection has neither', () => {
    const w = mountCard({ printUrl: null, download: null });
    expect(w.find('.print-card__print').exists()).toBe(false);
    expect(w.find('.print-card__download').exists()).toBe(false);
  });

  it('shows the status chip only when the collection has a status; translates titles', () => {
    expect(mountCard({ statusText: null }).find('.v-chip').exists()).toBe(
      false
    );
    expect(
      mountCard({}, 'pt-BR').find('.print-card__print').attributes('title')
    ).toBe('Imprimir este item');
  });
});
