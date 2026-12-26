import { define } from '../../internal/define.js';

import { BbKbd } from './class.js';

define('bb-kbd', BbKbd);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-kbd': BbKbd;
  }
}
