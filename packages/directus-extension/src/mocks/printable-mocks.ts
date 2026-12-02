import {
  type IPrintSettings,
  normalizePrintSettings,
} from '@devix-tecnologia/print-view-contract';
import type { Item } from '../layout/sheet-url.js';
import type { MockRequest, MockRoute } from './directus-mocks.js';

/**
 * A catalogue of things people print, so the stories demonstrate what this
 * extension actually is: a way to print ANY collection, not the one it was
 * extracted from.
 *
 * The variety is not decoration. Each shape drives different code: the grid
 * (21 labels on an A4 against 4 cards in a single column), the scale of the art
 * inside a card (portrait, landscape, square, and a whole page), and the
 * per-page count the options panel announces.
 */
export interface PrintableKind {
  /** Collection name, and the segment of the mock print endpoint. */
  id: string;
  label: string;
  /** How many fit an A4, for the story titles. Kept honest by the geometry. */
  note: string;
  settings: IPrintSettings;
  items: Item[];
  /** The printable fragment of an item: CSS scoped to this kind, plus markup. */
  fragmentOf: (item: Item) => string;
}

/** Shared skeleton: a print piece is a box of its own physical size. */
function box(
  id: string,
  widthMm: number,
  heightMm: number,
  rules: string
): string {
  return `<style>
.art-${id}{box-sizing:border-box;width:${widthMm}mm;height:${heightMm}mm;margin:0;
background:#fff;color:#10243a;font-family:Inter,system-ui,sans-serif;
print-color-adjust:exact;-webkit-print-color-adjust:exact;overflow:hidden}
${rules}
</style>`;
}

const BADGE = {
  id: 'badge',
  label: 'Crachá de acesso',
  widthMm: 70,
  heightMm: 100,
};

const kinds: PrintableKind[] = [
  {
    id: BADGE.id,
    label: BADGE.label,
    note: '70 × 100 mm, retrato — 4 por A4',
    settings: normalizePrintSettings(
      {
        item_print_url: '/print/badge/{{code}}',
        item_fragment_url: '/print/badge/{{code}}?format=fragment',
        card_image_url: '/print/badge/{{code}}?format=png',
        key_field: 'code',
        status_field: 'status',
        active_values: 'issued,active',
        item_width_mm: 70,
        item_height_mm: 100,
        bleed_mm: 3,
        crop_marks: true,
        card_template: '{{code}} — {{holder}}',
      },
      'badge'
    ),
    items: [
      { id: 'a', code: 'bd-1234', holder: 'Ana Prado', status: 'issued' },
      { id: 'b', code: 'bd-1235', holder: 'Bruno Sá', status: 'issued' },
      { id: 'c', code: 'bd-1236', holder: 'Célia Reis', status: 'active' },
      { id: 'd', code: 'bd-1237', holder: 'Davi Luz', status: 'issued' },
      { id: 'e', code: 'bd-1238', holder: 'Elis Mota', status: 'issued' },
    ],
    fragmentOf: (item) => `${box(
      'badge',
      70,
      100,
      `.art-badge{display:flex;flex-direction:column;justify-content:space-between;
padding:8mm 6mm;border-radius:3mm;background:#071d35;color:#fff;text-align:center}
.art-badge__code{align-self:center;width:34mm;height:34mm;
background:repeating-conic-gradient(#000 0 25%,#fff 0 50%) 0 0/6mm 6mm}
.art-badge h1{margin:0;font-size:20pt;letter-spacing:.04em}
.art-badge small{opacity:.75;font-size:7pt}`
    )}
<article class="art-badge">
  <small>ACESSO — VISITANTE</small>
  <div class="art-badge__code"></div>
  <h1>${String(item.code).toUpperCase()}</h1>
  <small>${item.holder}</small>
</article>`,
  },
  {
    id: 'shelf_label',
    label: 'Etiqueta de prateleira',
    note: '50 × 25 mm, paisagem — 21 por A4',
    settings: normalizePrintSettings(
      {
        item_print_url: '/print/shelf_label/{{sku}}',
        item_fragment_url: '/print/shelf_label/{{sku}}?format=fragment',
        key_field: 'sku',
        item_width_mm: 50,
        item_height_mm: 25,
        bleed_mm: 0,
        crop_marks: true,
        card_template: '{{name}}',
      },
      'shelf_label'
    ),
    // enough to fill an A4 (21 per page) and spill onto a second one, because
    // a label sheet is only convincing when it is full
    items: [
      ['Café torrado 500g', 'R$ 24,90'],
      ['Arroz integral 1kg', 'R$ 12,50'],
      ['Azeite extra virgem', 'R$ 39,00'],
      ['Farinha de trigo 1kg', 'R$ 6,80'],
      ['Leite condensado', 'R$ 7,40'],
      ['Chá de camomila', 'R$ 9,90'],
      ['Açúcar mascavo 1kg', 'R$ 11,20'],
      ['Feijão carioca 1kg', 'R$ 8,70'],
      ['Macarrão grano duro', 'R$ 5,90'],
      ['Molho de tomate', 'R$ 4,30'],
      ['Sal marinho 1kg', 'R$ 3,90'],
      ['Vinagre de maçã', 'R$ 10,10'],
      ['Aveia em flocos', 'R$ 8,40'],
      ['Granola sem açúcar', 'R$ 18,90'],
      ['Mel silvestre 500g', 'R$ 32,00'],
      ['Castanha-do-pará', 'R$ 41,50'],
      ['Leite em pó 400g', 'R$ 19,70'],
      ['Biscoito integral', 'R$ 7,10'],
      ['Suco de uva 1,5L', 'R$ 22,40'],
      ['Água de coco 1L', 'R$ 9,20'],
      ['Fermento químico', 'R$ 4,80'],
      ['Chocolate 70% 100g', 'R$ 14,60'],
      ['Pasta de amendoim', 'R$ 21,30'],
      ['Grão-de-bico 500g', 'R$ 13,00'],
    ].map(([name, price], index) => ({
      id: index + 1,
      sku: String(7891 + index),
      name,
      price,
    })),
    fragmentOf: (item) => `${box(
      'shelf_label',
      50,
      25,
      `.art-shelf_label{display:flex;flex-direction:column;justify-content:space-between;
padding:2mm 3mm;border:0.3mm solid #10243a}
.art-shelf_label b{font-size:7pt;line-height:1.1}
.art-shelf_label__row{display:flex;align-items:flex-end;justify-content:space-between}
.art-shelf_label__price{font-size:12pt;font-weight:800}
.art-shelf_label__bars{height:5mm;width:18mm;background:
repeating-linear-gradient(90deg,#000 0 .4mm,#fff .4mm 1mm)}`
    )}
<article class="art-shelf_label">
  <b>${item.name}</b>
  <div class="art-shelf_label__row">
    <span class="art-shelf_label__price">${item.price}</span>
    <span class="art-shelf_label__bars"></span>
  </div>
</article>`,
  },
  {
    id: 'business_card',
    label: 'Cartão de visita',
    note: '90 × 50 mm, paisagem — 4 por A4, numa coluna',
    settings: normalizePrintSettings(
      {
        item_print_url: '/print/business_card/{{slug}}',
        item_fragment_url: '/print/business_card/{{slug}}?format=fragment',
        key_field: 'slug',
        item_width_mm: 90,
        item_height_mm: 50,
        bleed_mm: 3,
        crop_marks: true,
        card_template: '{{name}} — {{role}}',
      },
      'business_card'
    ),
    items: [
      {
        id: 1,
        slug: 'ana-prado',
        name: 'Ana Prado',
        role: 'Arquiteta de dados',
        email: 'ana@exemplo.com',
      },
      {
        id: 2,
        slug: 'bruno-sa',
        name: 'Bruno Sá',
        role: 'Operações',
        email: 'bruno@exemplo.com',
      },
      {
        id: 3,
        slug: 'celia-reis',
        name: 'Célia Reis',
        role: 'Design',
        email: 'celia@exemplo.com',
      },
    ],
    fragmentOf: (item) => `${box(
      'business_card',
      90,
      50,
      `.art-business_card{display:flex;flex-direction:column;justify-content:center;gap:1.5mm;
padding:6mm 7mm;border-left:4mm solid #0e7986}
.art-business_card h1{margin:0;font-size:13pt}
.art-business_card span{font-size:8pt;color:#4a5c70}`
    )}
<article class="art-business_card">
  <h1>${item.name}</h1>
  <span>${item.role}</span>
  <span>${item.email}</span>
</article>`,
  },
  {
    id: 'seal',
    label: 'Selo de inspeção',
    note: '60 × 60 mm, quadrado — 6 por A4',
    settings: normalizePrintSettings(
      {
        item_print_url: '/print/seal/{{number}}',
        item_fragment_url: '/print/seal/{{number}}?format=fragment',
        key_field: 'number',
        item_width_mm: 60,
        item_height_mm: 60,
        bleed_mm: 3,
        crop_marks: true,
        card_template: 'Selo {{number}} — {{year}}',
      },
      'seal'
    ),
    items: [
      { id: 1, number: '0142', year: '2026' },
      { id: 2, number: '0143', year: '2026' },
      { id: 3, number: '0144', year: '2026' },
    ],
    fragmentOf: (item) => `${box(
      'seal',
      60,
      60,
      `.art-seal{display:flex;flex-direction:column;align-items:center;justify-content:center;
gap:1mm;border:1mm solid #1f9d78;border-radius:50%;text-align:center}
.art-seal strong{font-size:18pt;letter-spacing:.05em}
.art-seal small{font-size:7pt;text-transform:uppercase;letter-spacing:.18em;color:#1f9d78}`
    )}
<article class="art-seal">
  <small>Inspecionado</small>
  <strong>${item.number}</strong>
  <small>${item.year}</small>
</article>`,
  },
  {
    id: 'certificate',
    label: 'Certificado',
    note: '210 × 297 mm — uma página por item, não entra em folha composta',
    settings: normalizePrintSettings(
      {
        item_print_url: '/print/certificate/{{id}}',
        item_fragment_url: '/print/certificate/{{id}}?format=fragment',
        item_width_mm: 210,
        item_height_mm: 297,
        bleed_mm: 0,
        crop_marks: false,
        card_template: '{{holder}}',
      },
      'certificate'
    ),
    items: [
      { id: 1, holder: 'Ana Prado', course: 'Operação de guilhotina' },
      { id: 2, holder: 'Bruno Sá', course: 'Operação de guilhotina' },
    ],
    fragmentOf: (item) => `${box(
      'certificate',
      210,
      297,
      `.art-certificate{display:flex;flex-direction:column;align-items:center;
justify-content:center;gap:8mm;padding:24mm;border:2mm double #0b2947;text-align:center}
.art-certificate small{font-size:10pt;letter-spacing:.3em;text-transform:uppercase;color:#4a5c70}
.art-certificate h1{margin:0;font-size:28pt}
.art-certificate__rule{width:70mm;border-top:.4mm solid #10243a;padding-top:2mm;font-size:9pt}`
    )}
<article class="art-certificate">
  <small>Certificado de conclusão</small>
  <h1>${item.holder}</h1>
  <span>concluiu ${item.course}</span>
  <div class="art-certificate__rule">Coordenação</div>
</article>`,
  },
];

export const PRINTABLE_KINDS = kinds;

export function printableKind(id: string): PrintableKind {
  const kind = kinds.find((k) => k.id === id);
  if (!kind) throw new Error(`printable kind desconhecido: ${id}`);
  return kind;
}

/**
 * The api of a Directus that knows every kind above: the row of whichever
 * collection is asked for, its items, and the printable fragment of one item.
 * This is what makes a story run the page's real loading path.
 */
export function printableApiRoutes(): Record<string, MockRoute> {
  const routes: Record<string, MockRoute> = {
    '/items/print_settings': ({ config }: MockRequest) => {
      const filter = config?.params?.filter as
        | { collection?: { _eq?: string } }
        | undefined;
      const asked = filter?.collection?._eq;
      const kind = kinds.find((k) => k.id === asked);
      return { data: kind ? [{ ...kind.settings, id: 9 }] : [] };
    },
    // `/print/<kind>/<key>?format=fragment` — index 0 is the empty string
    // before the leading slash, 1 is `print`, so the kind is 2 and the key 3.
    '/print/': ({ url }: MockRequest) => {
      const [, , id, key] = url.split('?')[0]!.split('/');
      const kind = printableKind(id!);
      const item =
        kind.items.find(
          (candidate) =>
            String(candidate[kind.settings.key_field ?? 'id']) === key
        ) ?? kind.items[0]!;
      return kind.fragmentOf(item);
    },
  };

  for (const kind of kinds) {
    routes[`/items/${kind.id}`] = { data: kind.items };
  }

  return routes;
}
