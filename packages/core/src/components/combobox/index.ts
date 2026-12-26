import { define } from '../../internal/define.js';
import { BbOption } from '../select/class.js';

import { BbCombobox } from './class.js';

define('bb-combobox', BbCombobox);
define('bb-option', BbOption);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-combobox': BbCombobox;
  }
}
