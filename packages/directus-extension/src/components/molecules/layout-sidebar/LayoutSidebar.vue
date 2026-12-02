<!--
  Slot `sidebar`: one more section of the app sidebar (the accordion the other
  sections use), with a summary of the collection's print settings and the
  link to edit them.
-->
<template>
  <sidebar-detail
    class="print-sidebar"
    v-if="settingsState.status === 'ready'"
    icon="print"
    :title="t('sidebarTitle')"
  >
    <dl class="print-sidebar__summary">
      <dt>{{ t('sidebarItemSize') }}</dt>
      <dd>
        {{ settingsState.settings.item_width_mm }} ×
        {{ settingsState.settings.item_height_mm }} mm
      </dd>
      <dt>{{ t('sidebarBleed') }}</dt>
      <dd>
        {{
          settingsState.settings.bleed_mm > 0
            ? `${settingsState.settings.bleed_mm} mm`
            : t('sidebarNoBleed')
        }}
      </dd>
      <dt>{{ t('sidebarSheet') }}</dt>
      <dd>
        {{
          settingsState.settings.sheet_print_url
            ? t('sidebarSheetServer')
            : t('sidebarSheetComposed')
        }}
      </dd>
    </dl>
    <router-link class="print-sidebar__edit" :to="settingsEditUrl">
      {{ t('sidebarEdit') }}
    </router-link>
  </sidebar-detail>
  <span v-else />
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import type { PrintSettingsState } from '../../../layout/use-print-settings.js';
import { MESSAGES } from '../../../shared/messages.js';
import type { LayoutSidebarProps } from './LayoutSidebar.types.js';

defineProps<LayoutSidebarProps>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });
</script>

<style scoped>
.print-sidebar__summary {
  margin: 0 0 8px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 12px;
  font-size: 13px;
}

.print-sidebar__summary dt {
  color: var(--theme--foreground-subdued);
}

.print-sidebar__summary dd {
  margin: 0;
}

.print-sidebar__edit {
  color: var(--theme--primary);
}
</style>
