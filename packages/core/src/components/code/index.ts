import { define } from '../../internal/define.js';

import { BbCode } from './class.js';

define('bb-code', BbCode);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-code': BbCode;
  }
}
