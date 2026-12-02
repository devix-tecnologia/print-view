// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { adoptFragmentCss, splitFragment } from './fragment-css.js';

afterEach(() => {
  for (const el of document.head.querySelectorAll('[data-print-fragment-css]'))
    el.remove();
});

describe('splitFragment — the CSS travels once, the markup per card', () => {
  it('separates the style blocks from the body', () => {
    expect(
      splitFragment(
        '<style>.a{color:red}</style><article class="a">x</article>'
      )
    ).toEqual({ css: '.a{color:red}', body: '<article class="a">x</article>' });
  });

  it('joins several style blocks and keeps the rest in order', () => {
    expect(
      splitFragment('<style>a{}</style><p>1</p><style>b{}</style><p>2</p>')
    ).toEqual({
      css: 'a{}\nb{}',
      body: '<p>1</p><p>2</p>',
    });
  });

  it('handles a fragment with no style, and an empty one', () => {
    expect(splitFragment('<article>x</article>')).toEqual({
      css: '',
      body: '<article>x</article>',
    });
    expect(splitFragment('')).toEqual({ css: '', body: '' });
  });

  it('tolerates attributes and newlines in the style tag', () => {
    expect(
      splitFragment('<style type="text/css">\n.a{}\n</style>\n<p>x</p>').css
    ).toBe('.a{}');
  });
});

describe('adoptFragmentCss — one stylesheet in the document, however many cards use it', () => {
  const css = '.demo{color:red}';

  it('inserts the stylesheet once and keeps it while anyone uses it', () => {
    const first = adoptFragmentCss(css);
    const second = adoptFragmentCss(css);
    expect(
      document.head.querySelectorAll('[data-print-fragment-css]')
    ).toHaveLength(1);
    expect(
      document.head.querySelector('[data-print-fragment-css]')!.textContent
    ).toBe(css);

    first();
    expect(
      document.head.querySelectorAll('[data-print-fragment-css]')
    ).toHaveLength(1);
    second();
    expect(
      document.head.querySelectorAll('[data-print-fragment-css]')
    ).toHaveLength(0);
  });

  it('different stylesheets live side by side', () => {
    adoptFragmentCss(css);
    adoptFragmentCss('.other{color:blue}');
    expect(
      document.head.querySelectorAll('[data-print-fragment-css]')
    ).toHaveLength(2);
  });

  it('empty css adopts nothing, and releasing twice is harmless', () => {
    const release = adoptFragmentCss('');
    expect(
      document.head.querySelectorAll('[data-print-fragment-css]')
    ).toHaveLength(0);
    release();
    release();
  });

  it('a stylesheet released and adopted again comes back', () => {
    adoptFragmentCss(css)();
    adoptFragmentCss(css);
    expect(
      document.head.querySelectorAll('[data-print-fragment-css]')
    ).toHaveLength(1);
  });
});
