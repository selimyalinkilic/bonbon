import { define } from '../../internal/define.js';

import { BbColorPicker } from './class.js';

define('bb-color-picker', BbColorPicker);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-color-picker': BbColorPicker;
  }
}
