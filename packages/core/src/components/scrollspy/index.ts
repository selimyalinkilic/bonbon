import { define } from '../../internal/define.js';

import { BbScrollspy } from './class.js';

define('bb-scrollspy', BbScrollspy);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-scrollspy': BbScrollspy;
  }
}
