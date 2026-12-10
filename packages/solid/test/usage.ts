/** Type-level usage checks: compiled by `tsc` (no emit) as part of `pnpm wrappers`. */
import type {
  BbButtonAttributes,
  BbDialogAttributes,
  BbSwitchAttributes,
  BonbonIntrinsicElements,
  StateOf,
} from '../src/index.js';

export const sw: BbSwitchAttributes = {
  'prop:checked': true,
  onChange: (event) => event.type,
  'data-testid': 'sw',
};
export const dialog: BbDialogAttributes = {
  open: true,
  ref: (element) => element.addEventListener('bb-close', () => undefined),
};
export const button: BbButtonAttributes = { variant: 'ghost', class: 'x' };

// @ts-expect-error checked is a boolean property
export const wrong: BbSwitchAttributes = { 'prop:checked': 'yes' };
// @ts-expect-error variant is a closed union
export const wrongVariant: BbButtonAttributes = { variant: 'rainbow' };

export const tag: keyof BonbonIntrinsicElements = 'bb-switch';
export const state: StateOf<'bb-switch'> = 'on';
// @ts-expect-error not part of the switch vocabulary
export const bad: StateOf<'bb-switch'> = 'open';
