import { define } from '../../internal/define.js';

import { BbTimePicker } from './class.js';

define('bb-time-picker', BbTimePicker);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-time-picker': BbTimePicker;
  }
}
