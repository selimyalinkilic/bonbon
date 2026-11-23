import type { Page } from '@playwright/test';

import { BbHandle } from './handle.js';

/**
 * Helpers added by component files. Each `src/components/<name>.ts` augments this interface and
 * calls `registerHelper`:
 *
 *   declare module '../bb.js' { interface BbHelpers { switch(testid: string): BbSwitch } }
 *   registerHelper('switch', (page, testid: string) => new BbSwitch(page, testid));
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface BbHelpers {}

export interface BbBase {
  readonly page: Page;
  /** Generic handle for any component by `data-testid`. */
  by(testid: string): BbHandle;
}

export type Bb = BbBase & BbHelpers;

type HelperFactory = (page: Page, ...args: never[]) => unknown;
const registry = new Map<string, HelperFactory>();

/** Register a component helper under `name`; `bb(page)[name](...args)` then calls `factory`. */
export function registerHelper<K extends keyof BbHelpers>(
  name: K & string,
  factory: (
    page: Page,
    ...args: Parameters<Extract<BbHelpers[K], (...a: never[]) => unknown>>
  ) => unknown,
): void {
  registry.set(name, factory as unknown as HelperFactory);
}

/** Entry point: `bb(page).by('id')`, plus every registered component helper. */
export function bb(page: Page): Bb {
  const base: BbBase = { page, by: (testid) => new BbHandle(page, testid) };
  const helpers: Record<string, (...args: never[]) => unknown> = {};
  for (const [name, factory] of registry) {
    helpers[name] = (...args: never[]) =>
      (factory as (p: Page, ...a: never[]) => unknown)(page, ...args);
  }
  return Object.assign(base, helpers) as Bb;
}
