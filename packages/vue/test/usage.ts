/** Type-level usage checks: compiled by `tsc` (no emit) as part of `pnpm wrappers`. */
import { h } from 'vue';

import { BbButton, BbDialog, BbSwitch, BonbonVue, type StateOf } from '../src/index.js';

export const ok = [
  h(BbButton, { variant: 'ghost', onClick: () => undefined }),
  h(BbSwitch, { modelValue: true, 'onUpdate:modelValue': (value: boolean) => value }),
  h(BbDialog, { open: true, 'onBb-request-close': (event) => event.detail.reason }),
  BonbonVue,
];

// @ts-expect-error variant is a closed union
h(BbButton, { variant: 'rainbow' });
// @ts-expect-error modelValue is a boolean for bb-switch
h(BbSwitch, { modelValue: 'yes' });

export const state: StateOf<'bb-switch'> = 'on';
// @ts-expect-error not part of the switch vocabulary
export const bad: StateOf<'bb-switch'> = 'open';
