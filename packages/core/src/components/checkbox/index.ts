import { define } from '../../internal/define.js';

import { BbCheckbox } from './class.js';

define('bb-checkbox', BbCheckbox);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-checkbox': BbCheckbox;
  }
}
