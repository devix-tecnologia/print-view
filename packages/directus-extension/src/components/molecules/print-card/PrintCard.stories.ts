import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { cardPropsFor, generateMockData } from './PrintCard.mock';
import PrintCard from './PrintCard.vue';

/**
 * PrintCard — one item of the list, as a card.
 *
 * Objective: let someone choosing what to print see WHICH item each card is,
 * and reach printing it in one click. What fills the middle depends on what the
 * collection can serve, and the first stories are that ladder: the collection's
 * icon when it serves nothing, the item's image when it serves one, the real
 * printable art when it serves a fragment and the option is on.
 *
 * Then one story per printable kind. The card knows no shape: a portrait badge,
 * a landscape shelf label, a square seal and a whole A4 certificate all arrive
 * as a fragment plus the size declared in `print_settings`, and are scaled to
 * fit — never enlarged.
 */
const meta: Meta<typeof PrintCard> = {
  title: '02 - Moléculas/PrintCard',
  component: PrintCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One item as a card: selection, status, the picture (icon, image or the real art), ' +
          'the card text and the print/download actions.',
      },
    },
  },
  args: { ...generateMockData().props },
  render: (args) => ({
    components: { PrintCard },
    setup() {
      return { args };
    },
    template: '<div style="width:240px"><PrintCard v-bind="args" /></div>',
  }),
} satisfies Meta<typeof PrintCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No image and no fragment: the collection's icon is the honest placeholder. */
export const CollectionIcon: Story = { name: 'Ícone da coleção' };

export const ItemImage: Story = {
  name: 'Imagem do item',
  parameters: {
    docs: {
      description: {
        story:
          'With `card_image_url`, the card shows the item instead of an icon that is the same on every card. ' +
          'The image is lazy and falls back to the icon if it fails.',
      },
    },
  },
  args: {
    imageUrl:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 70" width="70" height="70">' +
          '<rect width="70" height="70" fill="#fff"/><g fill="#071d35">' +
          '<rect x="6" y="6" width="18" height="18"/><rect x="46" y="6" width="18" height="18"/>' +
          '<rect x="6" y="46" width="18" height="18"/><rect x="30" y="30" width="10" height="10"/>' +
          '<rect x="46" y="46" width="8" height="8"/><rect x="58" y="58" width="6" height="6"/>' +
          '</g></svg>'
      ),
  },
};

export const RealArt: Story = {
  name: 'Arte real',
  parameters: {
    docs: {
      description: {
        story:
          'The layout option "draw the real art" makes the card show the collection\'s printable ' +
          'fragment, scaled. The art is then the label, so the card text gives way and the key ' +
          'moves to the footer.',
      },
    },
  },
  args: { artUrl: '/badges/bd-1234?format=fragment', showKey: true },
};

export const RealArtPending: Story = {
  name: 'Arte real — carregando',
  args: {
    artUrl: '/badges/bd-1234?format=fragment',
    showKey: true,
    // never settles: the placeholder is what a card shows while its art travels
    fetchArt: () => new Promise<string>(() => {}),
  },
};

export const Unprintable: Story = {
  name: 'Item sem nada imprimível',
  parameters: {
    docs: {
      description: {
        story:
          'An item the collection does not serve — a revoked badge, say — has no printable art. The ' +
          'card says so and drops the ' +
          'print and download actions, because a button that answers 404 is worse than no button.',
      },
    },
  },
  args: {
    // a coherent item: the one whose art the endpoint no longer serves
    item: {
      id: 'd0c2',
      code: 'bd-1239',
      holder: 'Davi Luz',
      status: 'revoked',
    },
    itemLink: '/content/badge/d0c2',
    keyLabel: 'bd-1239',
    statusText: 'revoked',
    active: false,
    artUrl: '/badges/bd-1239?format=fragment',
    showKey: true,
    printUrl: '/badges/bd-1239',
    download: { href: '/badges/bd-1239?format=svg', filename: 'bd-1239.svg' },
    fetchArt: async () => {
      throw new Error('404');
    },
  },
};

export const Selected: Story = {
  name: 'Marcado para a folha',
  args: { selected: true },
};

export const Inactive: Story = {
  name: 'Fora de circulação',
  args: { active: false, statusText: 'revoked' },
};

/** Smoke — the card names the item and offers the two actions. */
export const Smoke: Story = {
  play: async ({ canvasElement }) => {
    const text = canvasElement.textContent ?? '';
    if (!text.includes('bd-1234'))
      throw new Error('the card does not name the item');
    if (!canvasElement.querySelector('.print-card__print'))
      throw new Error('the card has no print action');
  },
};

/*
 * One story per kind of printed matter. Written out rather than generated: a
 * story has to be its own named export for Storybook to see it, and the docs
 * page reads better in a deliberate order — from the smallest piece to a whole
 * page.
 */

export const ShelfLabel: Story = {
  name: 'Etiqueta de prateleira — 50 × 25 mm, paisagem',
  parameters: {
    docs: {
      description: {
        story:
          'Landscape and small: the art is scaled to the card width and the box follows its ' +
          'proportions, so a wide piece does not pretend to be tall.',
      },
    },
  },
  args: cardPropsFor('shelf_label'),
};

export const BusinessCard: Story = {
  name: 'Cartão de visita — 90 × 50 mm',
  args: cardPropsFor('business_card'),
};

export const Seal: Story = {
  name: 'Selo de inspeção — 60 × 60 mm, quadrado',
  args: cardPropsFor('seal'),
};

export const Badge: Story = {
  name: 'Crachá — 70 × 100 mm, retrato',
  args: cardPropsFor('badge'),
};

export const Certificate: Story = {
  name: 'Certificado — 210 × 297 mm, uma página inteira',
  parameters: {
    docs: {
      description: {
        story:
          'A whole A4 in a 200px card: the art is only ever shrunk, so it lands around `0.09` and ' +
          'reads as a thumbnail of the page. Enough to tell one certificate from another, which ' +
          'is what a list is for.',
      },
    },
  },
  args: cardPropsFor('certificate'),
};
