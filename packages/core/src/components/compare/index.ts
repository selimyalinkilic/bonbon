import { define } from '../../internal/define.js';

import { BbCompare } from './class.js';

define('bb-compare', BbCompare);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-compare': BbCompare;
  }
}
