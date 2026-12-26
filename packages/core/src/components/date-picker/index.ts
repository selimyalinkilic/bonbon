import { define } from '../../internal/define.js';

import { BbDatePicker } from './class.js';

define('bb-date-picker', BbDatePicker);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-date-picker': BbDatePicker;
  }
}
