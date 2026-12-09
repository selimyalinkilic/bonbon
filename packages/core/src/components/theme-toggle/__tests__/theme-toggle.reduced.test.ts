// Runs in the reduced-motion browser project (see packages/core/vitest.config.ts).
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbThemeToggle } from '../class.js';
import '../index.js';

type ViewTransitionDocument = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
});

describe('bb-theme-toggle under reduced motion', () => {
  it('skips the view transition for the fade and still switches the theme', async () => {
    const doc = document as ViewTransitionDocument;
    const original = doc.startViewTransition;
    const spy = vi.fn((cb: () => void) => {
      cb();
      return { finished: Promise.resolve() };
    });
    doc.startViewTransition = spy as unknown as ViewTransitionDocument['startViewTransition'];
    try {
      const host = document.createElement('div');
      host.innerHTML =
        '<bb-theme-toggle mode="light" transition="fade" storage-key=""></bb-theme-toggle>';
      document.body.append(host);
      const el = host.querySelector<BbThemeToggle>('bb-theme-toggle') as BbThemeToggle;
      await el.updateComplete;

      el.shadowRoot?.querySelector<HTMLButtonElement>('button')?.click();
      await el.updateComplete;

      expect(spy).not.toHaveBeenCalled();
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    } finally {
      doc.startViewTransition = original;
    }
  });
});
