<!-- One item as a card: selection, status, the card text (render-template), print and download. -->
<template>
  <article
    class="print-card"
    :class="{
      'print-card--selected': selected,
      'print-card--inactive': active === false,
    }"
  >
    <header class="print-card__top">
      <v-checkbox
        class="print-card__select"
        v-if="selectable"
        :model-value="selected"
        @update:model-value="toggle()"
      />
      <span v-else />
      <v-chip class="print-card__status" v-if="statusText" small>{{
        statusText
      }}</v-chip>
    </header>

    <router-link class="print-card__body" :to="itemLink" :title="t('openItem')">
      <div
        class="print-card__art-box"
        v-if="artUrl"
        ref="artBox"
        :style="artBoxStyle"
      >
        <!--
          The fragment comes from an endpoint of this same Directus, at a URL an
          administrator wrote in `print_settings`, fetched with the viewer's own
          session — the same trust as a display template.
        -->
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div
          class="print-card__art"
          v-if="artBody"
          v-html="artBody"
          :style="artStyle"
        ></div>
        <span class="print-card__art-pending" v-else-if="artHtml === null" />
        <!--
          The art IS the printable content, so its absence is the answer: no
          thumbnail stands in for it here, because a picture would suggest the
          item prints when it does not.
        -->
        <span class="print-card__unprintable" v-else>{{
          t('cardUnprintable')
        }}</span>
      </div>
      <img
        class="print-card__image"
        v-else-if="imageUrl && !imageFailed"
        :src="imageUrl"
        alt=""
        loading="lazy"
        @error="imageFailed = true"
      />
      <v-icon class="print-card__icon" v-else :name="icon" />
      <span class="print-card__text" v-if="template && !artBody">
        <render-template
          :collection="collection"
          :template="template"
          :item="item"
        />
      </span>
      <span
        class="print-card__text print-card__text--key"
        v-else-if="!template && !artBody"
        >{{ keyLabel }}</span
      >
    </router-link>

    <footer class="print-card__bottom">
      <span class="print-card__key" v-if="showKey || artBody">{{
        keyLabel
      }}</span>
      <span v-else />
      <span class="print-card__actions">
        <a
          class="print-card__action print-card__download"
          v-if="download && !unprintable"
          :href="download.href"
          :download="download.filename"
          :title="t('downloadItem')"
        >
          <v-icon name="download" small />
        </a>
        <a
          class="print-card__action print-card__print"
          v-if="printUrl && !unprintable"
          :href="printUrl"
          target="_blank"
          rel="noopener noreferrer"
          :title="t('printItem')"
        >
          <v-icon name="print" small />
        </a>
      </span>
    </footer>
  </article>
</template>

<script setup lang="ts">
import {
  adoptFragmentCss,
  splitFragment,
} from '@storytype/components/utils/print-fragment';
import { artScale, mmToPx } from '@storytype/components/utils/print-geometry';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { useI18n } from 'vue-i18n';
import type { Item, ItemDownload } from '../../../layout/sheet-url.js';
import { MESSAGES } from '../../../shared/messages.js';
import type { PrintCardProps } from './PrintCard.types.js';

/**
 * Ceiling for the card's picture area, and for the real art with it.
 *
 * The art could be drawn at the card's full width (a 70×100mm label lands
 * around `0.78`), but then each card is ~390px tall and two rows fill the
 * screen — a list is for comparing many. Capped, the label's code stays
 * readable and a row costs a third less.
 */
const CARD_MEDIA_HEIGHT_PX = 200;

const props = defineProps<PrintCardProps>();

const { t } = useI18n({ useScope: 'local', messages: MESSAGES });

/*
 * A configured URL that 404s (or a collection that only serves images for some
 * items) falls back to the icon: a broken image frame in every card would be
 * worse than the icon it replaced.
 */
const imageFailed = ref(false);
watch(
  () => props.imageUrl,
  () => {
    imageFailed.value = false;
  }
);

/*
 * The card holds its own art, rather than being handed it by the layout.
 *
 * Two reasons. Each item of a list appears once, so there is nothing to
 * de-duplicate — that is the sheet's problem, where copies repeat an item. And
 * state kept in the layout's `setup` has to cross the Directus layout wrapper
 * to get here, which does not carry a later change through: the cards stayed on
 * "loading" until some unrelated re-render. Only the *fetching* comes from the
 * layout, as a function; the state lives where it is rendered.
 *
 * `null` while it has not arrived, `''` when it came back with nothing.
 */
const artHtml = ref<string | null>(null);
/** The fragment without its `<style>`: the CSS is adopted by the document once. */
const artBody = ref('');
let releaseCss: (() => void) | null = null;
const artBox = ref<HTMLElement | null>(null);
const boxWidth = ref(0);
let observer: IntersectionObserver | null = null;

function takeArt(html: string): void {
  const { css, body } = splitFragment(html);
  releaseCss?.();
  releaseCss = adoptFragmentCss(css);
  artHtml.value = html;
  artBody.value = body;
}

function dropArt(): void {
  releaseCss?.();
  releaseCss = null;
  artHtml.value = null;
  artBody.value = '';
}

async function askForArt(): Promise<void> {
  const url = props.artUrl;
  if (!url) return;
  try {
    const html = await props.fetchArt(url);
    // the option may have been turned off while the request was in flight
    if (props.artUrl === url) takeArt(html);
  } catch {
    // empty: the card falls back to the image, then to saying it cannot print
    if (props.artUrl === url) {
      artHtml.value = '';
      artBody.value = '';
    }
  }
}

/**
 * The collection was asked for this item's printable art and did not have it —
 * a revoked badge, for instance, is not served by its endpoint at all. Said
 * out loud, and the print actions go away, because a button that answers 404 is
 * worse than no button.
 *
 * Only the ART counts as evidence. A missing thumbnail says nothing about
 * whether the item prints, and outside real-art mode there is nothing to
 * conclude from: the icon stays the normal card, and the actions stay.
 */
const unprintable = computed(
  () => Boolean(props.artUrl) && artHtml.value === ''
);

function measure(): void {
  boxWidth.value = artBox.value?.clientWidth ?? 0;
}

function watchForVisibility(): void {
  if (!props.artUrl || observer) return;
  measure();
  if (typeof IntersectionObserver === 'undefined') {
    askForArt();
    return;
  }
  observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      askForArt();
      observer?.disconnect();
      observer = null;
    }
  });
  if (artBox.value) observer.observe(artBox.value);
}

onMounted(() => {
  window.addEventListener('resize', measure);
  watchForVisibility();
});

/*
 * The mode is a layout option, so a card that mounted without art gets a URL
 * later — `onMounted` alone would leave those cards waiting forever.
 */
watch(
  () => props.artUrl,
  async () => {
    observer?.disconnect();
    observer = null;
    dropArt();
    await nextTick();
    watchForVisibility();
  }
);

onBeforeUnmount(() => {
  window.removeEventListener('resize', measure);
  observer?.disconnect();
  releaseCss?.();
});

/**
 * The fragment draws itself at its physical size; the card only shrinks it. The
 * box takes the height that scale leaves, so the grid rows stay even.
 */
const scale = computed(() =>
  artScale(
    { widthMm: props.artWidthMm, heightMm: props.artHeightMm },
    { width: boxWidth.value, height: CARD_MEDIA_HEIGHT_PX }
  )
);

const artBoxStyle = computed(() =>
  scale.value > 0
    ? { height: `${Math.round(mmToPx(props.artHeightMm) * scale.value)}px` }
    : { height: `${CARD_MEDIA_HEIGHT_PX}px` }
);

/*
 * Centred by the SCALED width, computed here. A percentage `translate` would
 * centre by the element's unscaled size (transform does not change layout), and
 * the art would sit off to one side by half of what the scaling saved.
 */
const artStyle = computed(() => ({
  width: `${props.artWidthMm}mm`,
  height: `${props.artHeightMm}mm`,
  left: `${Math.max(0, Math.round((boxWidth.value - mmToPx(props.artWidthMm) * scale.value) / 2))}px`,
  transform: `scale(${scale.value})`,
}));
</script>

<style scoped>
.print-card {
  display: flex;
  flex-direction: column;
  border: var(--theme--border-width) solid var(--theme--border-color-subdued);
  border-radius: var(--theme--border-radius);
  background: var(--theme--background);
  overflow: hidden;
  transition:
    border-color var(--fast) var(--transition),
    box-shadow var(--fast) var(--transition);
}

.print-card:hover {
  border-color: var(--theme--border-color);
}

.print-card--selected {
  border-color: var(--theme--primary);
  box-shadow: 0 0 0 1px var(--theme--primary);
}

.print-card--inactive {
  opacity: 0.6;
}

.print-card__top,
.print-card__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
}

.print-card__top {
  background: var(--theme--background-subdued);
}

.print-card__body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 18px 12px 14px;
  color: var(--theme--foreground);
  text-decoration: none;
  text-align: center;
}

.print-card__icon {
  --v-icon-size: 40px;
  --v-icon-color: var(--theme--primary);
}

/*
 * The image is the card's centre of gravity: it gets the width and keeps its
 * proportions, so a tall badge and a wide label both read as themselves.
 */
.print-card__image {
  display: block;
  /*
   * A RESERVED box, not one that follows the picture. Two reasons, both learned
   * the hard way: an `img` sized `auto` has zero area until it loads, and
   * `loading="lazy"` never fires for a zero-area box, so the image would sit
   * unloaded forever; and a box per aspect ratio makes every card a different
   * height, which turns the grid ragged. `contain` keeps the proportions
   * inside it.
   */
  width: 100%;
  height: v-bind('`${CARD_MEDIA_HEIGHT_PX}px`');
  object-fit: contain;
}

.print-card__art-box {
  position: relative;
  width: 100%;
  overflow: hidden;
}

/*
 * The art keeps its own physical size and is scaled from the top left, so what
 * the card shows is the very markup that will be printed, only smaller.
 */
.print-card__art {
  position: absolute;
  top: 0;
  transform-origin: top left;
  background: #fff;
}

.print-card__art-pending {
  display: block;
  height: 100%;
  background: var(--theme--background-subdued);
}

.print-card__unprintable {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 12px;
  color: var(--theme--foreground-subdued);
  font-size: 12px;
  text-align: center;
}

.print-card__text {
  font-weight: 600;
  word-break: break-word;
}

.print-card__text--key {
  font-family: var(--theme--fonts--monospace--font-family);
}

.print-card__bottom {
  border-top: var(--theme--border-width) solid
    var(--theme--border-color-subdued);
}

.print-card__key {
  font-size: 12px;
  color: var(--theme--foreground-subdued);
  font-family: var(--theme--fonts--monospace--font-family);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.print-card__actions {
  display: inline-flex;
  gap: 2px;
}

.print-card__action {
  display: inline-flex;
  padding: 4px;
  border-radius: var(--theme--border-radius);
  color: var(--theme--foreground-subdued);
}

.print-card__action:hover {
  color: var(--theme--primary);
  background: var(--theme--background-subdued);
}
</style>
