import {
  activeValuesOf,
  type ISheetOptions,
  modeParam,
  normalizeSheetOptions,
  PRINT_LAYOUT_ID,
  PRINT_SETTINGS_COLLECTION,
} from '@devix-tecnologia/print-view-contract';
import {
  defineLayout,
  useApi,
  useCollection,
  useItems,
  useStores,
  useSync,
} from '@directus/extensions-sdk';
import type { Filter } from '@directus/types';
import { computed, ref, toRefs, watch } from 'vue';
import LayoutActions from '../components/molecules/layout-actions/LayoutActions.vue';
import LayoutSidebar from '../components/molecules/layout-sidebar/LayoutSidebar.vue';
import LayoutOptions from '../components/templates/layout-options/LayoutOptions.vue';
import PrintLayout from '../components/templates/print-layout/PrintLayout.vue';
import { cellSource } from '../shared/sheet-cell.js';
import { mergeActiveFilter } from './active-filter.js';
import { fetchAllKeys } from './fetch-all-keys.js';
import { fieldsToFetch, templateShowsField } from './fields-to-fetch.js';
import { openInNewTab, openWhenReady } from './open-in-new-tab.js';
import { publicRoot } from './public-root.js';
import {
  buildCardImage,
  buildItemDownload,
  buildItemPrintUrl,
  buildSheetUrl,
  type Item,
  itemKey,
} from './sheet-url.js';
import {
  loadPrintSettings,
  type PrintSettingsState,
} from './use-print-settings.js';

/** Presets point at this id (`layout: 'print'`). */
export const LAYOUT_ID = PRINT_LAYOUT_ID;

const DEFAULT_LIMIT = 24;

export interface LayoutQuery {
  sort?: string[];
  limit?: number;
  page?: number;
}

interface CollectionInfo {
  icon?: string | null;
  meta?: {
    display_template?: string | null;
    preview_url?: string | null;
  } | null;
}

export default defineLayout<Partial<ISheetOptions> | null, LayoutQuery | null>({
  id: LAYOUT_ID,
  name: 'Print',
  icon: 'print',
  component: PrintLayout,
  slots: {
    options: LayoutOptions,
    sidebar: LayoutSidebar,
    actions: LayoutActions,
  },
  setup(props, { emit }) {
    const selection = useSync(props, 'selection', emit);
    const layoutOptions = useSync(props, 'layoutOptions', emit);
    const layoutQuery = useSync(props, 'layoutQuery', emit);
    const { collection, filter, search } = toRefs(props);

    const api = useApi();
    const { useCollectionsStore } = useStores();
    const collectionsStore = useCollectionsStore();
    const { info, primaryKeyField } = useCollection(collection);

    const primaryKey = computed(() => primaryKeyField.value?.field ?? 'id');
    const collectionInfo = computed(() => info.value as CollectionInfo | null);
    const displayTemplate = computed(
      () => collectionInfo.value?.meta?.display_template ?? null
    );
    const previewUrl = computed(
      () => collectionInfo.value?.meta?.preview_url ?? null
    );
    const collectionIcon = computed(
      () => collectionInfo.value?.icon ?? 'print'
    );

    // ---- print_settings of this collection ----
    const settingsState = ref<PrintSettingsState>({ status: 'loading' });
    watch(
      collection,
      async (name) => {
        settingsState.value = { status: 'loading' };
        if (!name) return;
        const state = await loadPrintSettings(api, collectionsStore, name);
        if (collection.value === name) settingsState.value = state;
      },
      { immediate: true }
    );
    const settings = computed(() =>
      settingsState.value.status === 'ready'
        ? settingsState.value.settings
        : null
    );
    const ready = computed(() => settings.value !== null);
    const settingsEditUrl = computed(() =>
      settingsState.value.status === 'ready'
        ? `/content/${PRINT_SETTINGS_COLLECTION}/${settingsState.value.id}`
        : `/content/${PRINT_SETTINGS_COLLECTION}/+`
    );

    // ---- user options (layout_options.print) ----
    const options = computed(() =>
      normalizeSheetOptions(layoutOptions.value, settings.value?.copies_max)
    );
    function setOption<K extends keyof ISheetOptions>(
      key: K,
      value: ISheetOptions[K]
    ) {
      layoutOptions.value = { ...options.value, [key]: value };
    }
    const cardTemplate = computed(
      () =>
        options.value.cardTemplate ??
        settings.value?.card_template ??
        displayTemplate.value
    );

    // ---- query ----
    const keyField = computed(
      () => settings.value?.key_field ?? primaryKey.value
    );
    const page = computed(() => layoutQuery.value?.page ?? 1);
    const limit = computed(() => layoutQuery.value?.limit ?? DEFAULT_LIMIT);
    const sort = computed(() => layoutQuery.value?.sort ?? [keyField.value]);
    const fields = computed(() =>
      settings.value
        ? fieldsToFetch(primaryKey.value, cardTemplate.value, settings.value)
        : [primaryKey.value]
    );
    const effectiveFilter = computed<Filter | null>(() =>
      settings.value
        ? mergeActiveFilter(
            filter.value,
            settings.value,
            options.value.activeOnly
          )
        : filter.value
    );
    const goToPage = (p: number) => {
      layoutQuery.value = { ...(layoutQuery.value ?? {}), page: p };
    };

    const { items, loading, error, totalPages, itemCount, getItems } = useItems(
      collection,
      {
        fields,
        limit,
        sort,
        search,
        filter: effectiveFilter,
        page,
      }
    );

    // ---- URLs ----
    const root = publicRoot(window.location.pathname);
    const keyOf = (item: Item) =>
      settings.value
        ? itemKey(item, primaryKey.value, settings.value)
        : item[primaryKey.value];
    const printUrlOf = (item: Item) =>
      settings.value
        ? buildItemPrintUrl(
            root,
            settings.value,
            item,
            primaryKey.value,
            previewUrl.value
          )
        : null;
    /*
     * Real art mode: the card draws the collection's printable fragment. One
     * request per distinct URL, kept for as long as the list is open — copies
     * of a card (paging back and forth) do not pay again.
     */
    /*
     * Real art mode: the card draws the collection's printable fragment. The
     * URL is decided here (it is the same decision the composed sheet makes for
     * a cell); each card fetches its own — a list shows an item once, so there
     * is nothing to de-duplicate.
     */
    const artUrlOf = (item: Item): string | null => {
      const current = settings.value;
      if (!options.value.realArt || !current?.item_fragment_url) return null;
      const source = cellSource(
        root,
        current,
        item,
        primaryKey.value,
        modeParam(options.value)
      );
      return source.kind === 'fragment' ? source.url : null;
    };

    /** Só a busca vem do layout, que é quem tem o cliente HTTP; o estado é do cartão. */
    async function fetchArt(url: string): Promise<string> {
      const html = (await api.get(url)).data;
      return typeof html === 'string' ? html : '';
    }

    const imageOf = (item: Item) =>
      settings.value
        ? buildCardImage(root, settings.value, item, primaryKey.value)
        : null;
    /** With the key already in the card text, the footer would only repeat it. */
    const showKeyInFooter = computed(
      () => !templateShowsField(cardTemplate.value, keyField.value)
    );
    const downloadOf = (item: Item) =>
      settings.value
        ? buildItemDownload(root, settings.value, item, primaryKey.value)
        : null;
    const activeValues = computed(() =>
      settings.value ? activeValuesOf(settings.value) : []
    );
    /** `null` when the collection has no notion of active. */
    const isActive = (item: Item): boolean | null => {
      const field = settings.value?.status_field;
      if (!field || activeValues.value.length === 0) return null;
      return activeValues.value.includes(String(item[field]));
    };

    /** The card's status text — only when the collection has a status field. */
    const statusOf = (item: Item): string | null => {
      const field = settings.value?.status_field;
      if (!field) return null;
      const value = item[field];
      return value === null || value === undefined ? null : String(value);
    };

    const selectedKeys = computed(() => {
      const current = settings.value;
      if (!current) return [];
      const marked = new Set(selection.value.map(String));
      return (items.value as Item[])
        .filter((i) => marked.has(String(i[primaryKey.value])))
        .map((i) => itemKey(i, primaryKey.value, current));
    });
    const sheetUrlSelected = computed(() =>
      settings.value
        ? buildSheetUrl(root, settings.value, selectedKeys.value, options.value)
        : null
    );

    const printSelected = () => openInNewTab(sheetUrlSelected.value);

    const printAllBusy = ref(false);
    const printAllTruncated = ref<{ max: number; total: number } | null>(null);
    const printAllError = ref<string | null>(null);
    async function printAll(): Promise<void> {
      const current = settings.value;
      const currentCollection = collection.value;
      if (!current || !currentCollection) return;
      printAllBusy.value = true;
      printAllTruncated.value = null;
      printAllError.value = null;
      try {
        await openWhenReady(
          (async () => {
            const all = await fetchAllKeys(
              api,
              currentCollection,
              keyField.value,
              { filter: effectiveFilter.value, search: search.value ?? null },
              current.max_items
            );
            if (all.truncated)
              printAllTruncated.value = {
                max: current.max_items,
                total: all.total,
              };
            return buildSheetUrl(root, current, all.keys, options.value);
          })()
        );
      } catch (e) {
        printAllError.value = e instanceof Error ? e.message : String(e);
      } finally {
        printAllBusy.value = false;
      }
    }

    // ---- selection ----
    function toggleSelection(id: string | number) {
      const current = selection.value;
      selection.value = current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];
    }

    return {
      settingsState,
      settings,
      ready,
      settingsEditUrl,
      options,
      setOption,
      cardTemplate,
      collectionIcon,
      primaryKey,
      items,
      loading,
      error,
      page,
      totalPages,
      itemCount,
      goToPage,
      refresh: getItems,
      selection,
      toggleSelection,
      selectedKeys,
      selectedCount: computed(() => selectedKeys.value.length),
      sheetUrlSelected,
      keyOf,
      printUrlOf,
      downloadOf,
      imageOf,
      artUrlOf,
      fetchArt,
      artWidthMm: computed(() => settings.value?.item_width_mm ?? 70),
      artHeightMm: computed(() => settings.value?.item_height_mm ?? 100),
      showKeyInFooter,
      isActive,
      statusOf,
      printSelected,
      printAll,
      printAllBusy,
      printAllTruncated,
      printAllError,
    };
  },
});
