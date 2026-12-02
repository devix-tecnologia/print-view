import { describe, expect, it } from 'vitest';
import { fieldsFromTemplate, renderUrlTemplate } from './url-template.js';

describe('fieldsFromTemplate', () => {
  it('lists the item fields a template needs, ignoring the reserved placeholders', () => {
    expect(
      fieldsFromTemplate('/x/{{code}}?k={{key}}&b={{bleed}}&s={{ status }}')
    ).toEqual(['code', 'status']);
    expect(fieldsFromTemplate(null)).toEqual([]);
    expect(fieldsFromTemplate('{{a}} {{a}}')).toEqual(['a']);
  });
});

describe('renderUrlTemplate', () => {
  const item = { id: 7, code: 'bd 1234', status: 'active' };

  it('replaces item fields, URL-encoding each value', () => {
    expect(renderUrlTemplate('/badge-print/{{code}}', { item })).toBe(
      '/badge-print/bd%201234'
    );
  });

  it('fills the reserved placeholders from the context', () => {
    expect(
      renderUrlTemplate(
        '/f?codes={{keys}}&bleed={{bleed}}&copies={{copies}}&paper={{paper}}&mode={{mode}}&w={{width}}&h={{height}}&k={{key}}',
        {
          item,
          key: 'bd-1234',
          keys: ['bd-1234', 'bd-1235'],
          bleed: 3,
          copies: 2,
          paper: 'a4',
          mode: 'bw',
          width: 70,
          height: 100,
        }
      )
    ).toBe(
      '/f?codes=bd-1234%2Cbd-1235&bleed=3&copies=2&paper=a4&mode=bw&w=70&h=100&k=bd-1234'
    );
  });

  it('mode is empty in auto and bleed is 0 when bleed is off', () => {
    expect(renderUrlTemplate('?modo={{mode}}&s={{bleed}}', { item })).toBe(
      '?modo=&s=0'
    );
  });

  it('reads nested fields with dot paths', () => {
    expect(
      renderUrlTemplate('/{{owner.email}}', {
        item: { owner: { email: 'a@b.c' } },
      })
    ).toBe('/a%40b.c');
  });

  it('throws when a placeholder cannot be resolved — a leftover would print in silence', () => {
    expect(() => renderUrlTemplate('/x/{{missing}}', { item })).toThrow(
      /missing/
    );
    expect(() => renderUrlTemplate('/x/{{$thumbnail}}', { item })).toThrow(
      /\$thumbnail/
    );
    expect(() => renderUrlTemplate('/x/{{key}}', { item })).toThrow(/key/);
  });

  it('null field values are rendered empty — the endpoint decides', () => {
    expect(renderUrlTemplate('/x/{{status}}', { item: { status: null } })).toBe(
      '/x/'
    );
  });
});
