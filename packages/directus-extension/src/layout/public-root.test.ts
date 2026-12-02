import { describe, expect, it } from 'vitest';
import { publicRoot, resolveUrl } from './public-root.js';

describe('publicRoot — what comes before /admin in the pathname', () => {
  it('is empty at the root and the prefix under a subpath', () => {
    expect(publicRoot('/admin/content/badge')).toBe('');
    expect(publicRoot('/directus/admin/content/x')).toBe('/directus');
    expect(publicRoot('/a/b//admin')).toBe('/a/b');
  });

  it('assumes the root without /admin (embed, tests)', () => {
    expect(publicRoot('/')).toBe('');
    expect(publicRoot('/content')).toBe('');
  });
});

describe('resolveUrl', () => {
  it('prefixes root-relative URLs with the public root', () => {
    expect(resolveUrl('/directus', '/badge-print/bd-1234')).toBe(
      '/directus/badge-print/bd-1234'
    );
    expect(resolveUrl('', '/badge-print/bd-1234')).toBe('/badge-print/bd-1234');
    expect(resolveUrl('/directus', 'badge-print/bd-1234')).toBe(
      '/directus/badge-print/bd-1234'
    );
  });

  it('leaves absolute URLs alone', () => {
    expect(resolveUrl('/directus', 'https://print.example.com/x')).toBe(
      'https://print.example.com/x'
    );
    expect(resolveUrl('/directus', '//cdn.example.com/x')).toBe(
      '//cdn.example.com/x'
    );
  });
});
