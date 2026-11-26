/**
 * Deterministic page settling for the visual suite. Baselines are compared pixel-wise, so the page
 * must be fully upgraded, rendered and free of motion before the first capture:
 *  - every `bb-*` element in the document is defined and has finished its first Lit update;
 *  - web fonts are loaded (checked after the elements rendered, so text actually requested them);
 *  - transitions and animations are switched off inside every shadow root too (Playwright's
 *    `animations: 'disabled'` only fast-forwards the ones running at capture time, it does not stop
 *    new ones, e.g. the 120ms reduced-motion opacity fade or the loading-dots hop);
 *  - two animation frames have passed.
 */
import type { Page } from '@playwright/test';

export async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const freeze = new CSSStyleSheet();
    freeze.replaceSync(
      '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}',
    );
    const roots: Array<Document | ShadowRoot> = [document];
    const tags = new Set<string>();
    for (const el of document.querySelectorAll('*')) {
      if (el.localName.includes('-')) tags.add(el.localName);
      if (el.shadowRoot) roots.push(el.shadowRoot);
    }
    await Promise.all([...tags].map((tag) => customElements.whenDefined(tag)));
    // Elements render nested components (e.g. loading dots), so wait until nothing is pending.
    for (let pass = 0; pass < 3; pass++) {
      const hosts = [...document.querySelectorAll('*')].flatMap((el) => [
        el,
        ...(el.shadowRoot ? el.shadowRoot.querySelectorAll('*') : []),
      ]);
      await Promise.all(
        hosts.map((el) => (el as { updateComplete?: Promise<unknown> }).updateComplete),
      );
    }
    for (const el of document.querySelectorAll('*')) {
      if (el.shadowRoot && !roots.includes(el.shadowRoot)) roots.push(el.shadowRoot);
      for (const inner of el.shadowRoot?.querySelectorAll('*') ?? []) {
        if (inner.shadowRoot && !roots.includes(inner.shadowRoot)) roots.push(inner.shadowRoot);
      }
    }
    for (const root of roots) {
      if (!root.adoptedStyleSheets.includes(freeze)) {
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, freeze];
      }
    }
    await document.fonts.ready;
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  });
}
