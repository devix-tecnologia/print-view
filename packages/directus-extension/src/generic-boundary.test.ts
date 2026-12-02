import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A layout is a way of seeing ANY collection. The whole point of this extension
 * is that it is NOT one collection's layout with a generic name: everything it knows
 * about a collection comes from a `print_settings` row (data) or from that
 * collection's own endpoint (a contract), never from code in here.
 *
 * This test is that boundary, executable. It scans the package's own source and
 * fails if a collection's vocabulary reaches behaviour, or if this package
 * starts depending on another extension.
 *
 * If you need something a specific collection has, it belongs in its
 * `print_settings` row or behind one of the URL templates — not in an `if`.
 */
const SRC = new URL('.', import.meta.url).pathname;

/** Words of a specific domain: none of them may drive behaviour here. */
const COLLECTION_VOCABULARY = [
  'badge-print',
  // the demo collection of scripts/seed.ts must not leak into the extension
  'print_demo',
];

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      sourceFiles(path, out);
      continue;
    }
    if (/\.(ts|vue)$/.test(entry)) out.push(path);
  }
  return out;
}

const relative = (path: string) => path.slice(SRC.length);
const isTest = (path: string) => /\.test\.ts$/.test(path);

/**
 * Prose is documentation, not behaviour: a comment may name a collection as an
 * example (and the README does it a lot). Only code is scanned.
 */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

describe('generic boundary — this layout serves any collection', () => {
  const files = sourceFiles(SRC);

  it('has source to scan (a silent zero would make this test a decoration)', () => {
    expect(files.length).toBeGreaterThan(20);
    expect(files.some((f) => relative(f) === 'layout/index.ts')).toBe(true);
  });

  it('no collection vocabulary in behaviour, only in prose and test fixtures', () => {
    const offenders: string[] = [];
    for (const file of files.filter((f) => !isTest(f))) {
      const code = stripComments(readFileSync(file, 'utf8')).toLowerCase();
      for (const word of COLLECTION_VOCABULARY) {
        if (code.includes(word)) offenders.push(`${relative(file)}: "${word}"`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('never branches on a collection name', () => {
    const offenders: string[] = [];
    for (const file of files.filter((f) => !isTest(f))) {
      const code = stripComments(readFileSync(file, 'utf8'));
      // `collection === 'something'` is the shape a collection-specific layout takes
      if (/collection\s*(===?|!==?)\s*['"`]/.test(code))
        offenders.push(relative(file));
    }
    expect(offenders).toEqual([]);
  });

  it('depends on no other Directus extension', () => {
    const offenders: string[] = [];
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
        const specifier = match[1]!;
        if (specifier.includes('directus-extension-'))
          offenders.push(`${relative(file)}: ${specifier}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
