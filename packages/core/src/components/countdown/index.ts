import { define } from '../../internal/define.js';

import { BbCountdown } from './class.js';

define('bb-countdown', BbCountdown);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-countdown': BbCountdown;
  }
}
