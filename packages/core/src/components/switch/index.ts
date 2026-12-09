import { define } from '../../internal/define.js';

import { BbSwitch } from './class.js';

define('bb-switch', BbSwitch);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-switch': BbSwitch;
  }
}
