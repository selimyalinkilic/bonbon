import { define } from '../../internal/define.js';

import { BbSortable } from './class.js';

define('bb-sortable', BbSortable);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-sortable': BbSortable;
  }
}
