/**
 * The Directus app lives at `<root>/admin/...`; the public root is what comes
 * before. `@directus/utils` does not expose it to extensions, so it is derived
 * from the pathname. Without `/admin` (embed, tests) the root is assumed.
 */
export function publicRoot(pathname: string): string {
  const index = pathname.indexOf('/admin');
  if (index <= 0) return '';
  return pathname.slice(0, index).replace(/\/+$/, '');
}

/** Root-relative URLs get the public root; absolute ones are left alone. */
export function resolveUrl(root: string, url: string): string {
  if (/^([a-z][a-z0-9+.-]*:)?\/\//i.test(url)) return url;
  return url.startsWith('/') ? `${root}${url}` : `${root}/${url}`;
}
