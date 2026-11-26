/**
 * Shared helpers of the T-50 standards suites. The gate helpers themselves live in
 * `tools/standards/lib`; this file only picks the gate page URL and the project mode.
 */
import type { Page, TestInfo } from '@playwright/test';

export type GateMode = 'default' | 'forced-colors' | 'rtl' | 'reflow' | 'contrast-more';

export const modeOf = (info: TestInfo): GateMode =>
  ((info.project.metadata as { mode?: GateMode }).mode ?? 'default') as GateMode;

/** Opens the generated gate page of a tag and waits until the element is defined. */
export async function openGate(
  page: Page,
  tag: string,
  options: { mode?: GateMode; repeat?: number } = {},
): Promise<void> {
  const query = new URLSearchParams();
  if (options.mode === 'rtl') query.set('dir', 'rtl');
  if (options.repeat) query.set('repeat', String(options.repeat));
  const suffix = query.size ? `?${query.toString()}` : '';
  await page.goto(`/__page/${tag}.html${suffix}`);
  await page.waitForFunction((t) => customElements.get(t) !== undefined, tag);
  await page.evaluate(() => document.fonts.ready);
}

/** True when focusing the first host puts focus on or inside it (shadow roots included). */
export async function isFocusable(page: Page, tag: string): Promise<boolean> {
  return page
    .locator(tag)
    .first()
    .evaluate((host) => {
      (host as HTMLElement).focus();
      let active: Element | null = document.activeElement;
      while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      const inside =
        active === host || host.contains(active) || (host.shadowRoot?.contains(active) ?? false);
      (active as HTMLElement | null)?.blur();
      return inside && active !== document.body;
    });
}

/**
 * Animations still running one frame after load that animate anything but opacity (reduced
 * motion gate, PLAN 18.3). Walks shadow roots, since parts animate inside them.
 */
export async function motionProblems(page: Page, tag: string): Promise<string[]> {
  await page.evaluate(
    () =>
      new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );
  return page.evaluate((t) => {
    const out: string[] = [];
    const seen = new Set<Element>();
    const visit = (rootNode: ParentNode): void => {
      for (const el of rootNode.querySelectorAll('*')) {
        if (!seen.has(el)) {
          seen.add(el);
          for (const animation of el.getAnimations()) {
            if (animation.playState !== 'running') continue;
            const effect = animation.effect as KeyframeEffect | null;
            const props = (effect?.getKeyframes() ?? []).flatMap((k) =>
              Object.keys(k).filter(
                (p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p),
              ),
            );
            const moving = [...new Set(props)].filter((p) => p !== 'opacity');
            if (moving.length) out.push(`${t} <${el.localName}> animates ${moving.join(', ')}`);
          }
        }
        if (el.shadowRoot) visit(el.shadowRoot);
      }
    };
    visit(document);
    return out;
  }, tag);
}
