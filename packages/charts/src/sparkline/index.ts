import { define } from 'bonbon-ui/internal';

import { BbSparkline } from './class.js';

define('bb-sparkline', BbSparkline);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-sparkline': BbSparkline;
  }
}
