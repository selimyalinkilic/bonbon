/** Type-level usage checks: compiled by `tsc` (no emit) as part of `pnpm wrappers`. */
import type { OutputEmitterRef } from '@angular/core';

import type {
  BbButton,
  BbSwitch} from '../src/index.js';
import {
  BbDialog,
  BbSwitchValueAccessor,
  BONBON_ALL,
  type StateOf,
} from '../src/index.js';

type InputValue<T> = T extends { (): infer V } ? V : never;

export const checked: InputValue<BbSwitch['checked']> = true;
// @ts-expect-error checked is a boolean input
export const wrongChecked: InputValue<BbSwitch['checked']> = 'yes';
export const variant: InputValue<BbButton['variant']> = 'ghost';
// @ts-expect-error variant is a closed union
export const wrongVariant: InputValue<BbButton['variant']> = 'rainbow';

export const closeOutput: OutputEmitterRef<
  CustomEvent<{ reason: 'escape' | 'backdrop' | 'close-button' | 'api' }>
> = new BbDialog().bbRequestClose;

export const accessor: typeof BbSwitchValueAccessor = BbSwitchValueAccessor;
export const all: readonly unknown[] = BONBON_ALL;

export const state: StateOf<'bb-switch'> = 'on';
// @ts-expect-error not part of the switch vocabulary
export const bad: StateOf<'bb-switch'> = 'open';
