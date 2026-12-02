/**
 * A printable fragment carries its own `<style>`. Inlining it in every card
 * puts one copy of the same stylesheet in the document per card, which grows
 * with the page for no benefit: the markup differs per item, the CSS does not.
 *
 * So the CSS is lifted out and adopted ONCE per distinct stylesheet, with a
 * reference count — the last card to let go removes it. The blast radius is the
 * same as before (a `<style>` anywhere in the document is global either way),
 * only the number of copies changes.
 */
const STYLE_MARKER = 'data-print-fragment-css';
const STYLE_TAG = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;

export interface SplitFragment {
  /** Every style block, joined. Empty when the fragment has none. */
  css: string;
  /** The fragment without its style blocks. */
  body: string;
}

export function splitFragment(html: string): SplitFragment {
  const blocks: string[] = [];
  const body = html.replace(STYLE_TAG, (_whole, content: string) => {
    const css = content.trim();
    if (css) blocks.push(css);
    return '';
  });
  return { css: blocks.join('\n'), body: body.trim() };
}

const adopted = new Map<string, { element: HTMLStyleElement; count: number }>();

/**
 * Puts the stylesheet in the document if it is not there yet. Returns the
 * release function: call it when the card no longer needs the CSS.
 */
export function adoptFragmentCss(css: string): () => void {
  if (!css) return () => {};

  const existing = adopted.get(css);
  if (existing) {
    existing.count += 1;
    // Self-healing: if something else emptied the head (a reload, another
    // extension, a test), the count is still right but the stylesheet is gone.
    if (!existing.element.isConnected) document.head.append(existing.element);
  } else {
    const element = document.createElement('style');
    element.setAttribute(STYLE_MARKER, '');
    element.textContent = css;
    document.head.append(element);
    adopted.set(css, { element, count: 1 });
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const entry = adopted.get(css);
    if (!entry) return;
    entry.count -= 1;
    if (entry.count > 0) return;
    entry.element.remove();
    adopted.delete(css);
  };
}
