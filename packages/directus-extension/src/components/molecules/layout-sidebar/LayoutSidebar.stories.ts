import type { Meta, StoryObj } from '@storybook/vue3-vite';
import {
  generateMockData,
  serverSheetSettingsMock,
} from './LayoutSidebar.mock';
import LayoutSidebar from './LayoutSidebar.vue';

/**
 * LayoutSidebar — one more section of the app sidebar.
 *
 * Objective: say what the collection is configured to print, so nobody has to
 * open `print_settings` to find out the item size or where the sheet comes
 * from. Read-only, with a link to the row for whoever may change it.
 */
const meta: Meta<typeof LayoutSidebar> = {
  title: '02 - Moléculas/LayoutSidebar',
  component: LayoutSidebar,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "A summary of the collection's print settings, and the link to edit them.",
      },
    },
  },
  args: { ...generateMockData().props },
  render: (args) => ({
    components: { LayoutSidebar },
    setup() {
      return { args };
    },
    template: '<div style="width:280px"><LayoutSidebar v-bind="args" /></div>',
  }),
} satisfies Meta<typeof LayoutSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ComposedSheet: Story = { name: 'Folha composta aqui' };

export const ServerSheet: Story = {
  name: 'Folha pelo endpoint da coleção',
  args: {
    settingsState: {
      status: 'ready',
      id: 11,
      settings: serverSheetSettingsMock,
    },
  },
};

export const NotReady: Story = {
  name: 'Nada a resumir',
  args: { settingsState: { status: 'loading' } },
};
