import { describe, expect, it } from 'vitest';
import { MESSAGES } from './messages.js';

/** Sentinel: a key added in one language and forgotten in the other falls back to English silently. */
describe('MESSAGES', () => {
  it('has the same keys in en-US and pt-BR', () => {
    const en = Object.keys(MESSAGES['en-US']).sort();
    const pt = Object.keys(MESSAGES['pt-BR']).sort();
    expect(pt).toEqual(en);
    expect(en.length).toBeGreaterThan(0);
  });

  it('has no empty texts', () => {
    for (const locale of Object.values(MESSAGES))
      for (const [key, text] of Object.entries(locale))
        expect(text, key).not.toBe('');
  });
});
