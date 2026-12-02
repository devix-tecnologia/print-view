import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { generateMockData } from './LayoutActions.mock';
import LayoutActions from './LayoutActions.vue';

/**
 * LayoutActions — the two buttons in the list header.
 *
 * Objective: print what is selected, or everything the current filter matches.
 * "Print selected" is disabled with nothing marked rather than hidden, so the
 * selection has a visible purpose from the start.
 */
const meta: Meta<typeof LayoutActions> = {
  title: '02 - Moléculas/LayoutActions',
  component: LayoutActions,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Print the selected items or every item of the current filter.',
      },
    },
  },
  args: { ...generateMockData().props },
  render: (args) => ({
    components: { LayoutActions },
    setup() {
      return { args };
    },
    template:
      '<div style="display:flex;gap:8px"><LayoutActions v-bind="args" /></div>',
  }),
} satisfies Meta<typeof LayoutActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoSelection: Story = { name: 'Sem seleção' };

export const WithSelection: Story = {
  name: 'Com dois marcados',
  args: {
    selectedCount: 2,
    sheetUrlSelected: '/badges/sheet?codes=bd-1234,bd-1235',
  },
};

export const CollectingKeys: Story = {
  name: 'Reunindo os itens do filtro',
  parameters: {
    docs: {
      description: {
        story:
          '"Print all" first asks the API for every key of the current filter, so it waits — and ' +
          'the tab it will fill was already opened by the click, before the request.',
      },
    },
  },
  args: { printAllBusy: true },
};

export const EmptyList: Story = {
  name: 'Lista vazia',
  args: { itemCount: 0 },
};

export const NotReady: Story = {
  name: 'Coleção não configurada',
  args: { ready: false },
};
