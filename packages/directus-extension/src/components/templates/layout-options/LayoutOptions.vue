<!-- Slot `options`: the "Layout options" panel of the sidebar. -->
<template>
  <template v-if="ready && settings">
    <div class="field">
      <div class="type-label">{{ t('optionPaper') }}</div>
      <v-select
        :model-value="options.paper"
        :items="papers"
        @update:model-value="setOption('paper', $event)"
      />
    </div>
    <template v-if="options.paper === 'custom'">
      <div class="field">
        <div class="type-label">{{ t('optionPaperWidth') }}</div>
        <v-input
          type="number"
          :model-value="options.paperWidthMm"
          :min="10"
          @update:model-value="setOption('paperWidthMm', $event)"
        />
      </div>
      <div class="field">
        <div class="type-label">{{ t('optionPaperHeight') }}</div>
        <v-input
          type="number"
          :model-value="options.paperHeightMm"
          :min="10"
          @update:model-value="setOption('paperHeightMm', $event)"
        />
      </div>
    </template>
    <div class="field">
      <small class="type-note print-per-page">{{ perPageText }}</small>
    </div>
    <div class="field">
      <div class="type-label">{{ t('optionCopies') }}</div>
      <v-input
        type="number"
        :model-value="options.copies"
        :min="1"
        :max="settings.copies_max"
        @update:model-value="setOption('copies', $event)"
      />
    </div>
    <div class="field" v-if="settings.bleed_mm > 0">
      <v-checkbox
        :model-value="options.bleed"
        :label="t('optionBleed', { bleed: settings.bleed_mm })"
        @update:model-value="setOption('bleed', $event)"
      />
      <small class="type-note">{{ t('optionBleedHint') }}</small>
    </div>
    <div class="field">
      <div class="type-label">{{ t('optionMode') }}</div>
      <v-select
        :model-value="options.mode"
        :items="modes"
        @update:model-value="setOption('mode', $event)"
      />
    </div>
    <div class="field" v-if="activeValues.length > 0">
      <v-checkbox
        :model-value="options.activeOnly"
        :label="t('optionActiveOnly', { values: activeValues.join(', ') })"
        @update:model-value="setOption('activeOnly', $event)"
      />
    </div>
    <div class="field" v-if="settings.item_fragment_url">
      <v-checkbox
        class="print-real-art"
        :model-value="options.realArt"
        :label="t('optionRealArt')"
        @update:model-value="setOption('realArt', $event)"
      />
      <small class="type-note">{{ t('optionRealArtHint') }}</small>
    </div>
    <div class="field">
      <div class="type-label">{{ t('optionCardTemplate') }}</div>
      <v-collection-field-template
        :model-value="options.cardTemplate"
        :collection="collection"
        @update:model-value="setOption('cardTemplate', $event)"
      />
      <small class="type-note">{{ t('optionCardTemplateHint') }}</small>
    </div>
  </template>
</template>

<script setup lang="ts">
import {
  activeValuesOf,
  type IPrintSettings,
  type ISheetOptions,
} from '@devix-tecnologia/print-view-contract';
import {
  computeSheetGrid,
  DEFAULT_FRAME_MM,
  PAPERS,
} from '@storytype/components/utils/print-geometry';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { MESSAGES } from '../../../shared/messages.js';
import type { LayoutOptionsProps } from './LayoutOptions.types.js';

const props = defineProps<LayoutOptionsProps>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });

const papers = computed(() => [
  { text: t('paperA4'), value: 'a4' },
  { text: t('paperA3'), value: 'a3' },
  { text: t('paperCustom'), value: 'custom' },
]);
const modes = computed(() => [
  { text: t('modeAuto'), value: 'auto' },
  { text: t('modeColor'), value: 'color' },
  { text: t('modeBw'), value: 'bw' },
]);
const activeValues = computed(() =>
  props.settings ? activeValuesOf(props.settings) : []
);

/*
 * How many items a page holds is arithmetic, not a number to be typed by hand:
 * it comes from the same geometry the sheet itself uses, so what this panel
 * announces and what comes out of the printer cannot drift.
 */
const perPageText = computed(() => {
  const settings = props.settings;
  if (!settings) return '';
  const paper =
    props.options.paper === 'custom'
      ? {
          widthMm: props.options.paperWidthMm,
          heightMm: props.options.paperHeightMm,
          marginMm: PAPERS.a4.marginMm,
        }
      : PAPERS[props.options.paper];
  try {
    const grid = computeSheetGrid(paper, {
      widthMm: settings.item_width_mm,
      heightMm: settings.item_height_mm,
      bleedMm: props.options.bleed ? settings.bleed_mm : 0,
      frameMm: settings.crop_marks ? DEFAULT_FRAME_MM : 0,
    });
    return t('optionPerPage', {
      count: grid.perPage,
      columns: grid.columns,
      rows: grid.rows,
    });
  } catch {
    // The cell does not fit: say it here, where the paper was just chosen,
    // instead of letting the sheet page fail after the click.
    return t('optionPerPageTooSmall');
  }
});
</script>

<style scoped>
.field + .field {
  margin-top: 16px;
}
</style>
