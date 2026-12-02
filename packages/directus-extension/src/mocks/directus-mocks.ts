import type { App, Component } from 'vue';

/**
 * What the Directus app gives an extension, faked.
 *
 * The app registers `v-*` globally and provides the api client and the stores
 * by injection; neither exists in vitest or in Storybook, so both get them from
 * here. ONE definition for both, so a story cannot drift from what the tests
 * assert (and vice versa).
 *
 * The components are the real contract's shape, not its looks: same tag, same
 * props, same events, and the attributes the tests query. Storybook adds the
 * looks on top with `mockComponentsStyles`.
 */
export const DIRECTUS_MOCK_COMPONENTS: Record<string, Component> = {
  'v-notice': {
    template: '<div class="v-notice" :data-type="type"><slot /></div>',
    props: ['type'],
  },
  'v-info': {
    template:
      '<div class="v-info" :data-title="title"><strong>{{ title }}</strong><slot /></div>',
    props: ['title', 'icon', 'center'],
  },
  'v-progress-circular': { template: '<div class="v-progress">…</div>' },
  'v-chip': {
    template: '<span class="v-chip"><slot /></span>',
    props: ['small'],
  },
  /*
   * No text child: the real `v-icon` draws a glyph, and text here would leak
   * into every assertion on a button's label. The name travels as an attribute
   * and the CSS turns it into the glyph — see `mockComponentsStyles`.
   */
  'v-icon': {
    template:
      '<i class="v-icon" :data-name="name" :data-small="small || undefined" :data-left="left || undefined" />',
    props: ['name', 'small', 'left'],
  },
  'v-button': {
    template:
      '<button class="v-button" :disabled="disabled" @click="$emit(\'click\')"><slot /></button>',
    props: ['disabled', 'secondary', 'small', 'loading'],
    emits: ['click'],
  },
  'v-checkbox': {
    template:
      '<label class="v-checkbox-wrap" :data-label="label"><input type="checkbox" class="v-checkbox" :checked="modelValue" :data-label="label" @change="$emit(\'update:modelValue\', !modelValue)" /><span class="v-checkbox-label" v-if="label">{{ label }}</span></label>',
    props: ['modelValue', 'label'],
    emits: ['update:modelValue'],
  },
  'v-select': {
    template:
      '<select class="v-select" :value="modelValue" @change="$emit(\'update:modelValue\', $event.target.value)"><option v-for="i in items" :key="i.value" :value="i.value">{{ i.text }}</option></select>',
    props: ['modelValue', 'items'],
    emits: ['update:modelValue'],
  },
  'v-input': {
    template:
      '<input class="v-input" :type="type" :min="min" :max="max" :value="modelValue" @input="$emit(\'update:modelValue\', type === \'number\' ? Number($event.target.value) : $event.target.value)" />',
    props: ['modelValue', 'type', 'min', 'max'],
    emits: ['update:modelValue'],
  },
  'v-pagination': {
    template:
      '<nav class="v-pagination" :data-length="length" :data-page="modelValue">{{ modelValue }} / {{ length }}</nav>',
    props: ['modelValue', 'length', 'totalVisible', 'showFirstLast'],
  },
  'v-collection-field-template': {
    template:
      '<input class="v-template" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />',
    props: ['modelValue', 'collection'],
    emits: ['update:modelValue'],
  },
  'sidebar-detail': {
    template:
      '<section class="sidebar-detail" :data-title="title" :data-icon="icon"><header>{{ title }}</header><slot /></section>',
    props: ['title', 'icon'],
  },
  /**
   * The app resolves a display template against the item; here the template is
   * filled from the item so a story reads like the real card.
   */
  'render-template': {
    template:
      '<span class="render-template" :data-template="template">{{ filled }}</span>',
    props: ['template', 'collection', 'item'],
    computed: {
      filled(this: {
        template?: string;
        item?: Record<string, unknown>;
      }): string {
        return (this.template ?? '').replace(
          /\{\{\s*([^}]+?)\s*\}\}/g,
          (_whole, field: string) => String(this.item?.[field] ?? '')
        );
      },
    },
  },
};

/**
 * NOT from Directus: `router-link` is vue-router's. A test stubs it; Storybook
 * installs a real memory router instead, so links behave.
 */
export const ROUTER_MOCK_COMPONENTS: Record<string, Component> = {
  'router-link': {
    template: '<a class="router-link" :href="to"><slot /></a>',
    props: ['to'],
  },
};

/**
 * The theme variables the components style themselves with. They come from the
 * Directus app, so outside it every border, radius, colour and font collapses
 * to nothing and a story looks unfinished. These are the default light theme's
 * values, plus the two app-level spacing/timing variables the layout uses.
 *
 * `--print-view-*` come from `shared/print-mode/print-tokens.css`, which the
 * sheet page imports on its own.
 */
export const directusThemeTokens = `
:root{
  --theme--primary:#6644ff;
  --theme--background:#ffffff;
  --theme--background-subdued:#f7f8fa;
  --theme--foreground:#4f5464;
  --theme--foreground-subdued:#a2b5cd;
  --theme--border-color:#d3dae4;
  --theme--border-color-subdued:#e4eaf1;
  --theme--border-width:2px;
  --theme--border-radius:6px;
  --theme--fonts--monospace--font-family:'Fira Mono',monospace;
  --content-padding:32px;
  --content-padding-bottom:96px;
  --fast:150ms;
  --transition:cubic-bezier(0.25,0.46,0.45,0.94);
}
body{margin:0;background:var(--theme--background);color:var(--theme--foreground);
font-family:Inter,system-ui,-apple-system,sans-serif;font-size:14px}
`;

/** Enough of the Directus look for a story to be worth looking at. */
export const mockComponentsStyles = `
.v-notice{padding:12px 16px;border-radius:6px;background:#eef3f8;color:#31455c;font-size:13px}
.v-notice[data-type="warning"]{background:#fff5e5;color:#7a4b00}
.v-notice[data-type="danger"]{background:#fdecec;color:#8a1c1c}
.v-info{padding:24px;text-align:center;color:#6b7b8d;font-size:13px}
.v-info strong{display:block;margin-bottom:4px;color:#31455c;font-size:15px}
.v-chip{padding:2px 8px;border-radius:999px;background:#e7edf3;color:#4a5c70;font-size:11px}
/*
 * The real icon, from the name in the attribute.
 *
 * Material Symbols maps a ligature (\`badge\`, \`print\`) to a glyph, and
 * ligatures apply to generated content too — so the name can live in CSS
 * \`content\` instead of in a text node. That is what keeps \`textContent\`
 * empty, and a test's assertion on a button label untouched. Without the font
 * (offline) the name shows as text, which is still readable.
 *
 * \`--v-icon-size\`/\`--v-icon-color\` are the variables the app's own \`v-icon\`
 * honours, and the components set them.
 */
.v-icon{display:inline-flex;align-items:center;justify-content:center;font-style:normal;
color:var(--v-icon-color,currentColor);vertical-align:middle}
.v-icon::before{content:attr(data-name);font-family:'Material Symbols Rounded',monospace;
font-weight:400;font-size:var(--v-icon-size,24px);line-height:1;letter-spacing:normal;
font-variation-settings:'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24;
-webkit-font-feature-settings:'liga';font-feature-settings:'liga';word-wrap:normal;direction:ltr}
.v-icon[data-small]::before{font-size:var(--v-icon-size,18px)}
.v-icon[data-left]{margin-right:6px}
.v-button{border:0;border-radius:6px;padding:8px 12px;background:#6644ff;color:#fff;font:600 13px/1 Inter,system-ui,sans-serif;cursor:pointer}
.v-button[disabled]{opacity:.4;cursor:default}
.v-checkbox-wrap{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#31455c}
.v-select,.v-input,.v-template{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #d3dae1;border-radius:6px;font:13px Inter,system-ui,sans-serif}
.v-pagination{padding:8px;text-align:center;color:#6b7b8d;font-size:12px}
.sidebar-detail{border-top:1px solid #e4e9ee;padding:12px 0}
.sidebar-detail header{font:600 13px/1 Inter,system-ui,sans-serif;color:#31455c;margin-bottom:8px}

/*
 * Also the app's, not the components': \`type-label\` and \`type-note\` are global
 * Directus classes. Without them a field's hint runs inline right after its
 * label, which is how a story betrays that it is missing app CSS.
 */
.field{display:block}
.type-label{display:block;margin-bottom:4px;font:600 13px/1.2 Inter,system-ui,sans-serif;
color:var(--theme--foreground)}
.type-note{display:block;margin-top:4px;font-size:12px;line-height:1.4;
color:var(--theme--foreground-subdued)}
`;

export function registerDirectusMockComponents(app: App): void {
  for (const [name, component] of Object.entries(DIRECTUS_MOCK_COMPONENTS)) {
    if (!app.component(name)) app.component(name, component);
  }
}

export interface MockRequest {
  url: string;
  /** The axios config, so a route can read `params.filter` like the real API. */
  config?: { params?: Record<string, unknown> };
}

export type MockRoute = unknown | ((request: MockRequest) => unknown);

export interface MockApiOptions {
  /** Answered by URL prefix, the longest matching one first. */
  routes?: Record<string, MockRoute>;
  /** Used when no route matches. */
  fallback?: MockRoute;
}

/**
 * The slice of the api client this extension uses: `get`.
 *
 * A route may be a function of the request, because the real API answers by
 * more than the path: `print_settings` is asked for one collection through
 * `params.filter`, and a story with several printable kinds needs that.
 */
export function createMockApi(options: MockApiOptions = {}) {
  const routes = Object.entries(options.routes ?? {}).sort(
    ([a], [b]) => b.length - a.length
  );

  return {
    async get(url: string, config?: { params?: Record<string, unknown> }) {
      const match = routes.find(([route]) => url.startsWith(route));
      const value = match ? match[1] : options.fallback;
      return {
        data:
          typeof value === 'function'
            ? (value as (request: MockRequest) => unknown)({ url, config })
            : value,
      };
    },
  };
}

/** A collection as the app's stores describe it, trimmed to what is read here. */
export interface MockCollection {
  collection: string;
  icon?: string;
  meta?: { display_template?: string | null; preview_url?: string | null };
  /** The first field marked as the key answers `primaryKeyField`. */
  fields?: Array<{ field: string; primaryKey?: boolean }>;
}

/**
 * The stores an extension reaches through `useStores()`.
 *
 * Two consumers, and both have to be here or the app-level composables throw:
 * `loadPrintSettings` calls `useCollectionsStore().getCollection`, and the
 * SDK's own `useCollection()` reads `collections` plus
 * `useFieldsStore().getFieldsForCollectionSorted` to work out `info` and
 * `primaryKeyField`.
 */
export function createMockStores(collections: MockCollection[] = []) {
  const all =
    collections.length > 0 ? collections : [{ collection: 'print_settings' }];

  const fieldsOf = (collection: string) =>
    (all.find((c) => c.collection === collection)?.fields ?? []).map(
      (field) => ({
        collection,
        field: field.field,
        schema: { is_primary_key: field.primaryKey === true },
        meta: {},
      })
    );

  return {
    useCollectionsStore: () => ({
      collections: all,
      getCollection: (collection: string) =>
        all.find((c) => c.collection === collection) ?? null,
    }),
    useFieldsStore: () => ({
      getFieldsForCollectionSorted: fieldsOf,
      getFieldsForCollection: fieldsOf,
    }),
  };
}
