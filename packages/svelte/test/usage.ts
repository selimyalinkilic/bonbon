/** Type-level usage checks: compiled by `tsc` (no emit) as part of `pnpm wrappers`. */
import type { ComponentProps } from 'svelte';

import type { Dialog, Switch, Tabs } from '../src/generated/index.js';
import { type StateOf } from '../src/generated/index.js';

export const switchProps: ComponentProps<typeof Switch> = {
  checked: true,
  onchange: (event: Event) => event.type,
};
export const dialogProps: ComponentProps<typeof Dialog> = {
  open: true,
  'onbb-request-close': (event) => event.detail.reason,
};
export const tabsProps: ComponentProps<typeof Tabs> = {
  value: 'a',
  'onbb-change': (event) => event.detail.value,
};

// @ts-expect-error checked is a boolean
export const wrongProp: ComponentProps<typeof Switch> = { checked: 'yes' };
// @ts-expect-error unknown handler for the dialog
export const wrongEvent: ComponentProps<typeof Dialog> = { 'onbb-explode': () => undefined };

export const state: StateOf<'bb-switch'> = 'on';
// @ts-expect-error not part of the switch vocabulary
export const bad: StateOf<'bb-switch'> = 'open';
