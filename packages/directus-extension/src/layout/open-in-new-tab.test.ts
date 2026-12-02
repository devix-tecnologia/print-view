// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openInNewTab, openWhenReady } from './open-in-new-tab.js';

describe('openInNewTab', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('opens the URL in a new tab without opener', () => {
    const open = vi.fn();
    vi.stubGlobal('open', open);
    openInNewTab('/x');
    expect(open).toHaveBeenCalledWith('/x', '_blank', 'noopener');
  });

  it('does nothing for null', () => {
    const open = vi.fn();
    vi.stubGlobal('open', open);
    openInNewTab(null);
    expect(open).not.toHaveBeenCalled();
  });
});

describe('openWhenReady — the tab opens on the click, the URL comes later (popup blockers)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('opens about:blank synchronously, then navigates the tab', async () => {
    const tab = { location: { href: '' }, opener: {}, close: vi.fn() };
    const open = vi.fn(() => tab);
    vi.stubGlobal('open', open);

    const pending = openWhenReady(Promise.resolve('/sheet?keys=1'));
    expect(open).toHaveBeenCalledWith('about:blank', '_blank');
    expect(tab.opener).toBeNull();
    await pending;
    expect(tab.location.href).toBe('/sheet?keys=1');
  });

  it('closes the tab when there is nothing to open, and rethrows on failure', async () => {
    const tab = { location: { href: '' }, opener: {}, close: vi.fn() };
    vi.stubGlobal(
      'open',
      vi.fn(() => tab)
    );

    await openWhenReady(Promise.resolve(null));
    expect(tab.close).toHaveBeenCalledOnce();

    const tab2 = { location: { href: '' }, opener: {}, close: vi.fn() };
    vi.stubGlobal(
      'open',
      vi.fn(() => tab2)
    );
    await expect(
      openWhenReady(Promise.reject(new Error('boom')))
    ).rejects.toThrow('boom');
    expect(tab2.close).toHaveBeenCalledOnce();
  });

  it('falls back to window.open of the URL when the blank tab was blocked', async () => {
    const open = vi.fn(() => null);
    vi.stubGlobal('open', open);
    await openWhenReady(Promise.resolve('/sheet'));
    expect(open).toHaveBeenLastCalledWith('/sheet', '_blank', 'noopener');
  });
});
