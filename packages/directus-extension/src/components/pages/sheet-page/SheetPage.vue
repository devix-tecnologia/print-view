<!--
  `/admin/print/sheet` — the sheet composed by this extension (strategy (b)),
  for collections that do not render a sheet of their own (`sheet_print_url`).

  One document with N cells: the geometry (paper, grid, pagination, crop marks)
  is `@storytype/components/utils/print-geometry`, the same arithmetic a
  server-side endpoint can use. Each cell is either the collection's
  printable fragment inlined, or its page in an iframe — see `sheet-cell.ts`.
-->
<template>
  <div class="print-sheet-page" :class="printMode.printModeClass">
    <component
      v-if="state.status === 'ready'"
      v-text="state.css"
      :is="'style'"
    />

    <header class="print-toolbar" v-if="state.status === 'ready'">
      <div class="print-toolbar__doc">
        <span class="print-toolbar__icon">{{ state.paperLabel }}</span>
        <span class="print-toolbar__title">{{ t('sheetTitle') }}</span>
      </div>
      <span class="print-toolbar__meta">
        {{
          t('sheetMeta', {
            count: state.itemCount,
            pages: state.pages.length,
            paper: state.paperLabel,
          })
        }}
      </span>
      <div class="print-toolbar__actions">
        <div
          class="print-toolbar__modes"
          role="group"
          :aria-label="t('optionMode')"
        >
          <button
            class="print-toolbar__mode"
            type="button"
            :aria-pressed="!printMode.isBlackAndWhite"
            @click="printMode.setPrintMode('color')"
          >
            {{ t('modeColor') }}
          </button>
          <button
            class="print-toolbar__mode"
            type="button"
            :aria-pressed="printMode.isBlackAndWhite"
            @click="printMode.setPrintMode('bw')"
          >
            {{ t('modeBw') }}
          </button>
        </div>
        <button
          class="print-toolbar__print"
          type="button"
          @click="printMode.print()"
        >
          {{ t('print') }}
        </button>
      </div>
    </header>

    <v-notice v-if="state.status === 'loading'" type="info">{{
      t('sheetLoading')
    }}</v-notice>
    <v-notice v-else-if="state.status === 'notice'" :type="state.type">{{
      state.message
    }}</v-notice>

    <template v-if="state.status === 'ready'">
      <section
        class="print-page"
        v-for="(page, index) in state.pages"
        :key="index"
      >
        <div class="print-grid">
          <div class="print-cell" v-for="cell in page" :key="cell.cellKey">
            <template v-if="state.cropMarks">
              <span class="print-cell__mark print-cell__mark--tl"></span>
              <span class="print-cell__mark print-cell__mark--tr"></span>
              <span class="print-cell__mark print-cell__mark--bl"></span>
              <span class="print-cell__mark print-cell__mark--br"></span>
            </template>
            <div class="print-cell__content">
              <iframe
                class="print-cell__frame"
                v-if="cell.source.kind === 'frame'"
                :src="cell.source.url"
                :title="t('sheetTitle')"
                loading="eager"
              ></iframe>
              <!--
                The fragment comes from an endpoint of this same Directus, at a
                URL an administrator wrote in `print_settings`, fetched with the
                viewer's own session — the same trust as a display template.
              -->
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div
                v-else-if="cell.source.kind === 'fragment'"
                v-html="fragments[cell.source.url] ?? ''"
              ></div>
              <div class="print-cell__empty" v-else>
                {{ t('sheetCellEmpty') }}
              </div>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useApi, useCollection, useStores } from '@directus/extensions-sdk';
import { usePrintMode } from '../../../shared/print-mode/index.js';
import type { SheetPageProps } from './SheetPage.types.js';
import '../../../shared/print-mode/print-tokens.css';
import {
  type CellGeometry,
  computeSheetGrid,
  DEFAULT_FRAME_MM,
  paginate,
} from '@storytype/components/utils/print-geometry';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { fieldsToFetch } from '../../../layout/fields-to-fetch.js';
import {
  adoptFragmentCss,
  splitFragment,
} from '../../../layout/fragment-css.js';
import { publicRoot } from '../../../layout/public-root.js';
import { loadPrintSettings } from '../../../layout/use-print-settings.js';
import { sheetCss } from '../../../module/sheet-css.js';
import {
  expandCopies,
  type Item,
  orderByKeys,
} from '../../../module/sheet-items.js';
import { parseSheetQuery } from '../../../module/sheet-query.js';
import { MESSAGES } from '../../../shared/messages.js';
import { type CellSource, cellSource } from '../../../shared/sheet-cell.js';

const props = defineProps<SheetPageProps>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });
const api = useApi();
const { useCollectionsStore } = useStores();
const collectionsStore = useCollectionsStore();
const printMode = usePrintMode();

interface SheetCell {
  cellKey: string;
  source: CellSource;
}

type State =
  | { status: 'loading' }
  | { status: 'notice'; type: 'info' | 'warning' | 'danger'; message: string }
  | {
      status: 'ready';
      css: string;
      pages: SheetCell[][];
      itemCount: number;
      paperLabel: string;
      cropMarks: boolean;
    };

const state = ref<State>({ status: 'loading' });
/** The fragment markup by URL, without its `<style>` — see `releaseCss`. */
const fragments = ref<Record<string, string>>({});
/*
 * A fragment carries its own stylesheet, and a sheet can hold two hundred
 * cells: inlined per cell that is two hundred copies of the same CSS in one
 * document. Lifted out and adopted once per distinct stylesheet, released when
 * the page is rebuilt or left.
 */
let releaseCss: Array<() => void> = [];

function dropCss(): void {
  for (const release of releaseCss) release();
  releaseCss = [];
}

onBeforeUnmount(dropCss);

/** `a4` → `A4`; a custom paper reads better as its measurements. */
function paperLabelOf(
  label: string,
  widthMm: number,
  heightMm: number
): string {
  return /^[a-z]\d$/.test(label)
    ? label.toUpperCase()
    : `${widthMm}×${heightMm}mm`;
}

const collectionName = computed(() => {
  const parsed = parseSheetQuery(props.query);
  return parsed.status === 'ok' ? parsed.query.collection : null;
});
const { info, primaryKeyField } = useCollection(collectionName);

async function build(): Promise<void> {
  state.value = { status: 'loading' };
  dropCss();
  fragments.value = {};

  const parsed = parseSheetQuery(props.query);
  if (parsed.status === 'invalid') {
    state.value = {
      status: 'notice',
      type: parsed.reason === 'bad-paper' ? 'danger' : 'info',
      message:
        parsed.reason === 'bad-paper'
          ? t('sheetError', { message: t('sheetBadPaper') })
          : t('sheetNoKeys'),
    };
    return;
  }
  const { collection, keys, paper, paperLabel, copies, bleedMm, mode } =
    parsed.query;

  // `?mode=` carries the choice made in the layout; empty leaves the viewer's
  // saved preference (`usePrintMode`).
  if (mode) printMode.setPrintMode(mode);

  const settingsState = await loadPrintSettings(
    api,
    collectionsStore,
    collection
  );
  if (settingsState.status !== 'ready') {
    const message =
      settingsState.status === 'error'
        ? t('settingsError', { message: settingsState.message })
        : t(
            settingsState.status === 'unconfigured'
              ? 'unconfigured'
              : settingsState.status === 'forbidden'
                ? 'forbidden'
                : 'notInstalled'
          );
    state.value = {
      status: 'notice',
      type:
        settingsState.status === 'error'
          ? 'danger'
          : settingsState.status === 'unconfigured'
            ? 'info'
            : 'warning',
      message,
    };
    return;
  }
  const settings = settingsState.settings;
  const primaryKey = primaryKeyField.value?.field ?? 'id';
  const keyField = settings.key_field ?? primaryKey;

  let items: Item[];
  try {
    const response = (
      await api.get(`/items/${collection}`, {
        params: {
          fields: fieldsToFetch(primaryKey, null, settings),
          filter: { [keyField]: { _in: keys } },
          limit: -1,
        },
      })
    ).data as { data?: Item[] };
    items = orderByKeys(response.data ?? [], keys, keyField);
  } catch (error) {
    state.value = {
      status: 'notice',
      type: 'danger',
      message: t('itemsError', {
        message: error instanceof Error ? error.message : String(error),
      }),
    };
    return;
  }

  const cropMarks = settings.crop_marks;
  const cell: CellGeometry = {
    widthMm: settings.item_width_mm,
    heightMm: settings.item_height_mm,
    bleedMm,
    frameMm: cropMarks ? DEFAULT_FRAME_MM : 0,
  };

  const root = publicRoot(window.location.pathname);
  const previewUrl =
    (info.value as { meta?: { preview_url?: string | null } } | null)?.meta
      ?.preview_url ?? null;
  const cells: SheetCell[] = expandCopies(items, copies).map(
    ({ item, cellKey }) => ({
      cellKey,
      source: cellSource(root, settings, item, primaryKey, mode, previewUrl),
    })
  );

  try {
    const grid = computeSheetGrid(paper, cell);
    state.value = {
      status: 'ready',
      css: sheetCss(paper, cell, grid),
      pages: paginate(cells, grid.perPage),
      itemCount: items.length,
      paperLabel: paperLabelOf(paperLabel, paper.widthMm, paper.heightMm),
      cropMarks,
    };
  } catch (error) {
    state.value = {
      status: 'notice',
      type: 'danger',
      message: t('sheetError', {
        message: error instanceof Error ? error.message : String(error),
      }),
    };
    return;
  }

  await loadFragments(cells);
}

/**
 * One request per distinct fragment URL: copies of an item share it, and a
 * sheet of 200 cells must not become 200 requests.
 */
async function loadFragments(cells: readonly SheetCell[]): Promise<void> {
  const urls = [
    ...new Set(
      cells
        .filter((c) => c.source.kind === 'fragment')
        .map((c) => (c.source as { url: string }).url)
    ),
  ];
  for (const url of urls) {
    try {
      const html = (await api.get(url)).data;
      const { css, body } = splitFragment(typeof html === 'string' ? html : '');
      if (css) releaseCss.push(adoptFragmentCss(css));
      fragments.value = { ...fragments.value, [url]: body };
    } catch {
      // A fragment that fails leaves its cell empty; the rest of the sheet prints.
      fragments.value = { ...fragments.value, [url]: '' };
    }
  }
}

watch(() => props.query, build, { immediate: true, deep: true });
</script>

<style scoped>
/*
 * Screen-only chrome. The sheet itself is styled by the injected `sheetCss`
 * (unscoped on purpose: it also has to reach an inlined fragment's markup and
 * the `@page` rule, neither of which a scoped block can address).
 */
.print-toolbar {
  position: sticky;
  top: 12px;
  z-index: 1000;
  box-sizing: border-box;
  width: 210mm;
  max-width: calc(100vw - 32px);
  min-height: 46px;
  margin: 12px auto 14px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  background: rgb(250 252 253 / 96%);
  border: 1px solid #cbd4dc;
  border-radius: 10px;
  box-shadow: 0 6px 18px rgb(20 38 54 / 12%);
  color: #526476;
  font:
    12px Inter,
    system-ui,
    sans-serif;
}

.print-toolbar__doc {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.print-toolbar__icon {
  width: 34px;
  height: 28px;
  border-radius: 6px;
  background: var(--print-view-ink, #071d35);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 11px;
  flex-shrink: 0;
}

.print-toolbar__title {
  font-weight: 750;
  color: #1b3147;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.print-toolbar__meta {
  white-space: nowrap;
  color: var(--print-view-muted, #4a5c70);
}

.print-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.print-toolbar__modes {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  background: #dfe6eb;
  border: 1px solid #c8d2da;
  border-radius: 999px;
}

.print-toolbar__mode {
  appearance: none;
  border: 0;
  background: transparent;
  color: #526474;
  padding: 7px 12px;
  border-radius: 999px;
  font:
    700 12px/1 Inter,
    system-ui,
    sans-serif;
  cursor: pointer;
}

.print-toolbar__mode[aria-pressed='true'] {
  background: #fff;
  color: var(--print-view-ink-2, #0b2947);
  box-shadow: 0 1px 4px rgb(15 35 55 / 14%);
}

.print-toolbar__print {
  border: 1px solid var(--print-view-ink-2, #0b2947);
  background: var(--print-view-ink-2, #0b2947);
  color: #fff;
  border-radius: 999px;
  padding: 8px 13px;
  font:
    700 12px/1 Inter,
    system-ui,
    sans-serif;
  cursor: pointer;
}
</style>
