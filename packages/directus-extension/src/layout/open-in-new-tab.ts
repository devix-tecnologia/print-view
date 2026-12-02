/** Same origin → the session cookie authenticates; `noopener` keeps the tab isolated. */
export function openInNewTab(url: string | null): void {
  if (!url) return;
  window.open(url, '_blank', 'noopener');
}

/**
 * Popup blockers only allow `window.open` inside the click handler. When the
 * URL needs a request first ("print all" fetches the keys), the tab opens
 * blank on the click and navigates when the URL arrives.
 */
export async function openWhenReady(
  url: Promise<string | null>
): Promise<void> {
  const tab = window.open('about:blank', '_blank');
  if (tab) tab.opener = null;
  let resolved: string | null;
  try {
    resolved = await url;
  } catch (error) {
    tab?.close();
    throw error;
  }
  if (!resolved) {
    tab?.close();
    return;
  }
  if (tab) tab.location.href = resolved;
  else openInNewTab(resolved);
}
