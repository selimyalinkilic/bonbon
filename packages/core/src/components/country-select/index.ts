import { define } from '../../internal/define.js';

import { BbCountrySelect } from './class.js';

define('bb-country-select', BbCountrySelect);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-country-select': BbCountrySelect;
  }
}
