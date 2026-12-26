import { define } from '../../internal/define.js';

import { BbCelebrate } from './class.js';

define('bb-celebrate', BbCelebrate);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-celebrate': BbCelebrate;
  }
}
