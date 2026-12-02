import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { generateMockData, sheetQueryFor } from './SheetPage.mock';
import SheetPage from './SheetPage.vue';

/**
 * SheetPage — `/admin/print/sheet`, the sheet this extension composes.
 *
 * Objective: for a collection that does not render a sheet of its own, lay the
 * items out with the geometry of `@storytype/components` — the same arithmetic
 * a server-side sheet uses — so a cell is never two different sizes.
 *
 * The kinds below are the point: the same page gangs up 70×100mm badges four to
 * an A4, 50×25mm shelf labels twenty-one to an A4, and 90×50mm cards four in a
 * single column. Nothing in the page knows any of those shapes; they come from
 * each collection's row in `print_settings`.
 *
 * The api in `.storybook/preview.ts` answers the real loading path: the row of
 * whichever collection is asked for, its items, and one fragment per item.
 */
const meta: Meta<typeof SheetPage> = {
  title: '05 - Páginas/SheetPage',
  component: SheetPage,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The composed sheet: paper, grid, pagination and crop marks, with each cell drawn from ' +
          "the collection's printable fragment.",
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof SheetPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Five badges of 70×100mm: 2×2 cells per A4, so two pages. */
export const Badges: Story = { name: 'Crachás — 4 por A4' };

export const ShelfLabels: Story = {
  name: 'Etiquetas — 21 por A4',
  parameters: {
    docs: {
      description: {
        story:
          'A 50×25mm label with no bleed: the same page fits twenty-one of them, and the count ' +
          'is arithmetic, not a setting.',
      },
    },
  },
  args: { query: sheetQueryFor('shelf_label') },
};

export const BusinessCards: Story = {
  name: 'Cartões de visita — uma coluna',
  parameters: {
    docs: {
      description: {
        story:
          'At 90×50mm plus bleed and the mark frame, a cell is 104mm wide and only one fits the ' +
          '190mm of usable A4 width — four in a single column. Landscape art, same code.',
      },
    },
  },
  args: { query: sheetQueryFor('business_card') },
};

export const Seals: Story = {
  name: 'Selos quadrados — 6 por A4',
  args: { query: sheetQueryFor('seal') },
};

export const SealsOnA3WithCopies: Story = {
  name: 'Selos em A3, duas cópias de cada',
  args: { query: sheetQueryFor('seal', { paper: 'a3', copies: '2' }) },
};

export const BadgesNoBleed: Story = {
  name: 'Crachás sem sangria (faca de contorno)',
  parameters: {
    docs: {
      description: {
        story:
          'The cell shrinks by the bleed on every side, and the crop marks move to the edge of ' +
          'the art.',
      },
    },
  },
  args: { query: sheetQueryFor('badge', { bleed: '0' }) },
};

export const BlackAndWhite: Story = {
  name: 'Preto e branco',
  args: { query: sheetQueryFor('badge', { mode: 'bw' }) },
};

export const CertificateDoesNotGang: Story = {
  name: 'Certificado A4 — não entra em folha composta',
  parameters: {
    docs: {
      description: {
        story:
          'An item as big as the paper does not fit a sheet of it: the 10mm margin of the paper ' +
          'excludes it. The page says so instead of printing an empty grid — a full-page item is ' +
          'printed one per page from its own URL, not ganged up.',
      },
    },
  },
  args: { query: sheetQueryFor('certificate') },
};

export const NoKeys: Story = {
  name: 'Endereço sem itens',
  args: { query: { collection: 'badge' } },
};

export const BadPaper: Story = {
  name: 'Folha desconhecida no endereço',
  args: { query: sheetQueryFor('badge', { paper: 'letter' }) },
};
