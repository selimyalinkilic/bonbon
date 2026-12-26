import { define } from '../../internal/define.js';

import { BbStat } from './class.js';

define('bb-stat', BbStat);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-stat': BbStat;
  }
}
