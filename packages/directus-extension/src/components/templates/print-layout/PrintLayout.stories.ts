import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  bareSettingsStateMock,
  generateMockData,
  layoutPropsFor,
} from './PrintLayout.mock';
import PrintLayout from './PrintLayout.vue';

/**
 * PrintLayout — the collection's list as a grid of cards.
 *
 * Objective: the list you already open becomes the printing panel. Everything
 * that is query or state comes from the layout's `setup`; this component is
 * presentation, which is why every state below is a prop away.
 *
 * The states matter as much as the happy path: a collection with no row in
 * `print_settings`, a role that cannot read it, an install without the
 * collection at all. Each one has to say what to do next.
 *
 * And the same grid lists any kind of printed matter — labels, cards, seals,
 * badges, whole certificates — with the real art on. Nothing here knows those
 * shapes; each comes from its collection's row.
 */
const meta: Meta<typeof PrintLayout> = {
  title: '04 - Templates/PrintLayout',
  component: PrintLayout,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The grid of cards, its empty and error states, and the notices that explain a ' +
          'collection which is not configured for printing yet.',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof PrintLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: 'Cartões' };

export const RealArtBadges: Story = {
  name: 'Arte real — crachás',
  parameters: {
    docs: {
      description: {
        story:
          "The layout option on: every card draws the collection's printable fragment, so the " +
          'list shows what the printer will produce. The card text gives way to the art and the ' +
          'key moves to the footer.',
      },
    },
  },
  args: layoutPropsFor('badge', { realArt: true }),
};

export const RealArtShelfLabels: Story = {
  name: 'Arte real — etiquetas de prateleira',
  parameters: {
    docs: {
      description: {
        story:
          "A landscape 50 × 25 mm piece. The card box follows the art's proportions, and the " +
          'footer shows the sku because the card text is the product name.',
      },
    },
  },
  args: layoutPropsFor('shelf_label', { realArt: true, count: 8 }),
};

export const RealArtBusinessCards: Story = {
  name: 'Arte real — cartões de visita',
  args: layoutPropsFor('business_card', { realArt: true }),
};

export const RealArtSeals: Story = {
  name: 'Arte real — selos quadrados',
  args: layoutPropsFor('seal', { realArt: true }),
};

export const RealArtCertificates: Story = {
  name: 'Arte real — certificados A4',
  parameters: {
    docs: {
      description: {
        story:
          'A whole page per item: the art is only ever shrunk, so each card is a thumbnail of ' +
          'the certificate. Enough to tell them apart, which is what a list is for.',
      },
    },
  },
  args: layoutPropsFor('certificate', { realArt: true }),
};

export const Paginated: Story = {
  name: 'Com paginação',
  args: { page: 2, totalPages: 5 },
};

export const NoPrintableUrl: Story = {
  name: 'Coleção sem URL imprimível',
  parameters: {
    docs: {
      description: {
        story:
          'A row exists but points at nothing printable: the cards still list and link to the ' +
          'items, only without print and download.',
      },
    },
  },
  args: {
    settingsState: bareSettingsStateMock,
    printUrlOf: () => null,
    downloadOf: () => null,
    statusOf: () => null,
    isActive: () => null,
  },
};

export const Loading: Story = {
  name: 'Carregando a configuração',
  args: { settingsState: { status: 'loading' } },
};

export const Unconfigured: Story = {
  name: 'Coleção sem linha em print_settings',
  args: { settingsState: { status: 'unconfigured' } },
};

export const Forbidden: Story = {
  name: 'Papel sem leitura de print_settings',
  args: { settingsState: { status: 'forbidden' } },
};

export const NotInstalled: Story = {
  name: 'print_settings indisponível',
  args: { settingsState: { status: 'not-installed' } },
};

export const SettingsError: Story = {
  name: 'Erro ao ler a configuração',
  args: { settingsState: { status: 'error', message: 'Network Error' } },
};

export const Empty: Story = {
  name: 'Nenhum item no filtro',
  args: { items: [], itemCount: 0 },
};

export const ItemsError: Story = {
  name: 'Erro ao carregar os itens',
  args: { error: new Error('Forbidden') },
};

/** Smoke — one card per item, and the selected one is marked. */
export const Smoke: Story = {
  play: async ({ canvasElement }) => {
    const cards = canvasElement.querySelectorAll('.print-card');
    if (cards.length !== 4)
      throw new Error(`expected 4 cards, got ${cards.length}`);
    if (!canvasElement.querySelector('.print-card--selected'))
      throw new Error('the selected item is not marked');
  },
};
