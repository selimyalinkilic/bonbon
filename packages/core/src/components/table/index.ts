import { define } from '../../internal/define.js';

import { BbTable } from './class.js';

define('bb-table', BbTable);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-table': BbTable;
  }
}
