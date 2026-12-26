/** Type-level usage of the Solid wrappers; checked by tsc via test/types.test.ts. */
import type { BbEditorAttributes } from '../../src/editor/index.js';
import type {
  BbButtonAttributes,
  BbInputAttributes,
  BbSwitchAttributes,
  BbTabsAttributes,
} from '../../src/index.js';

export const sw: BbSwitchAttributes = {
  'prop:checked': true,
  onChange: (event) => event.type,
  'data-testid': 'sw',
};
export const input: BbInputAttributes = {
  value: 'a',
  type: 'email',
  onInput: (event) => event.type,
};
export const tabs: BbTabsAttributes = {
  value: 'a',
  ref: (element) => element.addEventListener('bb-change', () => undefined),
};
export const button: BbButtonAttributes = { variant: 'ghost', class: 'x' };

// @ts-expect-error checked is a boolean property
export const wrongChecked: BbSwitchAttributes = { 'prop:checked': 'yes' };
// @ts-expect-error variant is a closed union
export const wrongVariant: BbButtonAttributes = { variant: 'rainbow' };
// @ts-expect-error activation is a closed union
export const wrongActivation: BbTabsAttributes = { activation: 'diagonal' };

export const editor: BbEditorAttributes = { 'prop:upload': async (file) => file.name };
// @ts-expect-error upload gives back an address
export const wrongUpload: BbEditorAttributes = { 'prop:upload': async () => 4 };
