import { define } from '../../internal/define.js';

import { BbEmptyState } from './class.js';

define('bb-empty-state', BbEmptyState);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-empty-state': BbEmptyState;
  }
}
