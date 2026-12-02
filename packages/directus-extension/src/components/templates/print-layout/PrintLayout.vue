<!--
  Layout `print`: the collection's list as cards — one per item — with
  selection for the sheet and per-item print/download. Everything that is
  query/state comes from the setup (`index.ts`); this is presentation only.
-->
<template>
  <div class="print-layout">
    <v-progress-circular
      v-if="settingsState.status === 'loading'"
      indeterminate
    />

    <v-notice v-else-if="settingsState.status === 'unconfigured'" type="info">
      {{ t('unconfigured') }}
      <router-link :to="settingsEditUrl">{{ t('sidebarEdit') }}</router-link>
    </v-notice>
    <v-notice
      v-else-if="settingsState.status === 'not-installed'"
      type="warning"
    >
      {{ t('notInstalled') }}
    </v-notice>
    <v-notice v-else-if="settingsState.status === 'forbidden'" type="warning">
      {{ t('forbidden') }}
    </v-notice>
    <v-notice v-else-if="settingsState.status === 'error'" type="danger">
      {{ t('settingsError', { message: settingsState.message }) }}
    </v-notice>

    <template v-else>
      <v-notice v-if="error" type="danger">
        {{ t('itemsError', { message: errorMessage }) }}
      </v-notice>

      <template v-else>
        <v-progress-circular
          v-if="loading && items.length === 0"
          indeterminate
        />

        <v-info
          v-else-if="items.length === 0"
          :title="t('noItems')"
          :icon="collectionIcon"
          center
        >
          {{ t('noItemsHint') }}
        </v-info>

        <div class="print-layout__grid" v-else>
          <PrintCard
            v-for="item in items"
            :key="String(item[primaryKey])"
            :item="item"
            :collection="collection"
            :icon="collectionIcon"
            :template="cardTemplate"
            :item-link="`/content/${collection}/${encodeURIComponent(String(item[primaryKey]))}`"
            :key-label="String(keyOf(item) ?? '')"
            :status-text="statusOf(item)"
            :active="isActive(item)"
            :selected="selected.has(String(item[primaryKey]))"
            :selectable="showSelect !== 'none'"
            :image-url="imageOf(item)"
            :art-url="artUrlOf(item)"
            :art-width-mm="artWidthMm"
            :art-height-mm="artHeightMm"
            :fetch-art="fetchArt"
            :show-key="showKeyInFooter"
            :print-url="printUrlOf(item)"
            :download="downloadOf(item)"
            :toggle="() => toggleSelection(item[primaryKey] as string | number)"
          />
        </div>

        <footer class="print-layout__pagination" v-if="totalPages > 1">
          <v-pagination
            :model-value="page"
            :length="totalPages"
            :total-visible="7"
            show-first-last
            @update:model-value="goToPage"
          />
        </footer>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { Item, ItemDownload } from '../../../layout/sheet-url.js';
import type { PrintSettingsState } from '../../../layout/use-print-settings.js';
import { MESSAGES } from '../../../shared/messages.js';
import PrintCard from '../../molecules/print-card/PrintCard.vue';
import type { PrintLayoutProps } from './PrintLayout.types.js';

const props = defineProps<PrintLayoutProps>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });

const selected = computed(() => new Set(props.selection.map(String)));

const errorMessage = computed(() => {
  const e = props.error as { message?: string } | null;
  return e?.message ?? String(props.error);
});
</script>

<style scoped>
.print-layout {
  padding: var(--content-padding);
  padding-top: 0;
  padding-bottom: var(--content-padding-bottom);
}

.print-layout__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.print-layout__pagination {
  display: flex;
  justify-content: center;
  padding-top: 24px;
}
</style>
