import { define } from '../../internal/define.js';

import { BbNumberField } from './class.js';

define('bb-number-field', BbNumberField);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-number-field': BbNumberField;
  }
}
