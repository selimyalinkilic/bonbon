import { define } from '../../internal/define.js';

import { BbPagination } from './class.js';

define('bb-pagination', BbPagination);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-pagination': BbPagination;
  }
}
