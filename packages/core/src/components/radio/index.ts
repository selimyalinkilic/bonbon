import { define } from '../../internal/define.js';

import { BbRadio, BbRadioGroup } from './class.js';

define('bb-radio-group', BbRadioGroup);
define('bb-radio', BbRadio);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-radio-group': BbRadioGroup;
    'bb-radio': BbRadio;
  }
}
