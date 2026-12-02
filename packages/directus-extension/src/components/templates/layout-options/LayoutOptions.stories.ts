import {
  normalizePrintSettings,
  normalizeSheetOptions,
} from '@devix-tecnologia/print-view-contract';
import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { generateMockData } from './LayoutOptions.mock';
import LayoutOptions from './LayoutOptions.vue';

/**
 * LayoutOptions — the layout's own panel in the sidebar.
 *
 * Objective: hold the preferences of whoever prints (paper, copies, bleed,
 * colour, active only, card text) while the collection's own decisions stay in
 * `print_settings`. Changing an option here creates the user's preset, which is
 * exactly why URLs and geometry are NOT here.
 *
 * The panel adapts to the collection: no bleed configured, no bleed checkbox;
 * no status field, no "active only"; no fragment, no real-art option.
 */
const meta: Meta<typeof LayoutOptions> = {
  title: '04 - Templates/LayoutOptions',
  component: LayoutOptions,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "The user's print preferences, and the per-page count computed from the same geometry " +
          'the sheet itself uses.',
      },
    },
  },
  args: { ...generateMockData().props },
  render: (args) => ({
    components: { LayoutOptions },
    setup() {
      return { args };
    },
    template: '<div style="width:280px"><LayoutOptions v-bind="args" /></div>',
  }),
} satisfies Meta<typeof LayoutOptions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: 'A4' };

export const A3: Story = {
  name: 'A3 — nove por página',
  args: { options: normalizeSheetOptions({ paper: 'a3' }) },
};

export const CustomPaper: Story = {
  name: 'Folha personalizada',
  args: {
    options: normalizeSheetOptions({
      paper: 'custom',
      paperWidthMm: 100,
      paperHeightMm: 150,
    }),
  },
};

export const PaperTooSmall: Story = {
  name: 'Item não cabe na folha',
  parameters: {
    docs: {
      description: {
        story:
          'Said here, where the paper was just chosen, instead of letting the sheet page fail ' +
          'after the click.',
      },
    },
  },
  args: {
    options: normalizeSheetOptions({
      paper: 'custom',
      paperWidthMm: 50,
      paperHeightMm: 50,
    }),
  },
};

export const WithRealArt: Story = {
  name: 'Coleção com fragmento',
  parameters: {
    docs: {
      description: {
        story:
          'Only a collection that declares `item_fragment_url` is offered the real-art option, ' +
          'and it stays off by default.',
      },
    },
  },
};

export const MinimalCollection: Story = {
  name: 'Coleção sem sangria, status nem fragmento',
  args: {
    settings: normalizePrintSettings(
      { bleed_mm: 0, crop_marks: false },
      'badge'
    ),
  },
};

export const NotReady: Story = {
  name: 'Configuração não carregada',
  args: { ready: false },
};
