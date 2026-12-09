import { define } from '../../internal/define.js';

import { BbOption, BbSelect } from './class.js';

define('bb-select', BbSelect);
define('bb-option', BbOption);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-select': BbSelect;
    'bb-option': BbOption;
  }
}
