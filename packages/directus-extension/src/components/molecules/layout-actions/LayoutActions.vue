<!-- Slot `actions`: buttons in the list header, next to the search. -->
<template>
  <template v-if="ready">
    <v-button
      class="print-action"
      secondary
      small
      :disabled="!sheetUrlSelected"
      :title="t('printSelectedTitle')"
      @click="printSelected()"
    >
      <v-icon name="checklist" left />
      {{ t('printSelected', { count: selectedCount }) }}
    </v-button>
    <v-button
      class="print-action"
      small
      :disabled="printAllBusy || itemCount === 0"
      :loading="printAllBusy"
      :title="t('printAllTitle')"
      @click="printAll()"
    >
      <v-icon name="print" left />
      {{ t('printAll') }}
    </v-button>
  </template>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { MESSAGES } from '../../../shared/messages.js';
import type { LayoutActionsProps } from './LayoutActions.types.js';

defineProps<LayoutActionsProps>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });
</script>

<style scoped>
.print-action + .print-action {
  margin-left: 8px;
}
</style>
