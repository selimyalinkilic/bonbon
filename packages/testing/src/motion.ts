import type { Locator, Page } from '@playwright/test';

import type { BbAccent, BbMotion, BbTheme } from './types.js';

export interface WaitForMotionIdleOptions {
  /** Milliseconds before giving up. Default: 2x the element's `--bb-dur` plus 1000. */
  timeout?: number;
}

/**
 * Resolve once neither the element nor any descendant carries `data-animating`. Resolves at once
 * when nothing is animating. Rejects with a descriptive error when the attribute is still there
 * after the timeout, so a stuck animation fails fast instead of hanging the test.
 */
export async function waitForMotionIdle(
  locator: Locator,
  options: WaitForMotionIdleOptions = {},
): Promise<void> {
  await locator.waitFor({ state: 'attached' });
  const result = await locator.evaluate(
    (el, explicit) =>
      new Promise<{ idle: boolean; waited: number; limit: number }>((resolve) => {
        const busy = (): boolean =>
          el.hasAttribute('data-animating') || !!el.querySelector('[data-animating]');
        const raw = getComputedStyle(el).getPropertyValue('--bb-dur').trim();
        const num = parseFloat(raw);
        const dur = Number.isFinite(num) ? (raw.endsWith('ms') ? num : num * 1000) : 500;
        const limit = explicit ?? dur * 2 + 1000;
        const started = performance.now();
        const done = (idle: boolean): void => {
          observer.disconnect();
          clearTimeout(timer);
          resolve({ idle, waited: Math.round(performance.now() - started), limit });
        };
        const observer = new MutationObserver(() => {
          if (!busy()) done(true);
        });
        observer.observe(el, {
          attributes: true,
          attributeFilter: ['data-animating'],
          subtree: true,
        });
        const timer = setTimeout(() => done(!busy()), limit);
        if (!busy()) done(true);
      }),
    options.timeout,
  );
  if (!result.idle) {
    throw new Error(
      `waitForMotionIdle: ${locator.toString()} still has [data-animating] after ${result.waited}ms ` +
        `(limit ${result.limit}ms). An entrance, exit or layout transition never finished; ` +
        `check that the component removes data-animating on transitionend/animationend.`,
    );
  }
}

type RootAttribute = [name: string, value: string | null];

function applyRootAttribute([name, value]: RootAttribute): void {
  const apply = (root: Element): void => {
    if (value === null) root.removeAttribute(name);
    else root.setAttribute(name, value);
  };
  // Init scripts can run before the parser has created <html> (Chromium does), so wait for it.
  if (document.documentElement) {
    apply(document.documentElement);
    return;
  }
  const observer = new MutationObserver(() => {
    if (!document.documentElement) return;
    observer.disconnect();
    apply(document.documentElement);
  });
  observer.observe(document, { childList: true });
}

async function setRootAttribute(page: Page, name: string, value: string | null): Promise<void> {
  const arg: RootAttribute = [name, value];
  await page.evaluate(applyRootAttribute, arg);
  // Keep the setting across later navigations in the same page.
  await page.addInitScript(applyRootAttribute, arg);
}

/** Force a `data-motion` character on `<html>`. `mechanical` is the default (no attribute). */
export function setMotion(page: Page, motion: BbMotion): Promise<void> {
  return setRootAttribute(page, 'data-motion', motion === 'mechanical' ? null : motion);
}

/** Force `data-theme` on `<html>`. `system` removes the override so the OS preference applies. */
export function setTheme(page: Page, theme: BbTheme): Promise<void> {
  return setRootAttribute(page, 'data-theme', theme === 'system' ? null : theme);
}

/** Set the inherited `data-accent` on `<html>`. */
export function setAccent(page: Page, accent: BbAccent): Promise<void> {
  return setRootAttribute(page, 'data-accent', accent);
}
