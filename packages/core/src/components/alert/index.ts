import { define } from '../../internal/define.js';

import { BbAlert } from './class.js';

define('bb-alert', BbAlert);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-alert': BbAlert;
  }
}
