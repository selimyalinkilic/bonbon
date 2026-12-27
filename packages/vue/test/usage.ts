/** Type-level usage checks: compiled by `tsc` (no emit) as part of `pnpm wrappers`. */
import { h } from 'vue';

import type { BbDownloadButton, BbTable } from '../src/index.js';
import { BbButton, BbDialog, BbSwitch, BonbonVue, type StateOf } from '../src/index.js';

type Props<T extends abstract new (...args: never) => { $props: object }> =
  InstanceType<T>['$props'];

export const ok = [
  h(BbButton, { variant: 'ghost', onClick: () => undefined }),
  h(BbSwitch, { modelValue: true, 'onUpdate:modelValue': (value: boolean) => value }),
  h(BbDialog, { open: true, 'onBb-request-close': (event) => event.detail.reason }),
  // A template checks a prop against this type; what the wrapper does not know takes everything.
  { columns: [{ key: 'name' }], rows: [{ name: 'Maya' }] } satisfies Props<typeof BbTable>,
  { source: () => new Blob() } satisfies Props<typeof BbDownloadButton>,
  BonbonVue,
];

// @ts-expect-error variant is a closed union
h(BbButton, { variant: 'rainbow' });
// @ts-expect-error modelValue is a boolean for bb-switch
h(BbSwitch, { modelValue: 'yes' });

export const state: StateOf<'bb-switch'> = 'on';
// @ts-expect-error not part of the switch vocabulary
export const bad: StateOf<'bb-switch'> = 'open';
