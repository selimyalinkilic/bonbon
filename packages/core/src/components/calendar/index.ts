import { define } from '../../internal/define.js';

import { BbCalendar } from './class.js';

define('bb-calendar', BbCalendar);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-calendar': BbCalendar;
  }
}
