import { define } from '../../internal/define.js';

import { BbSkeleton } from './class.js';

define('bb-skeleton', BbSkeleton);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-skeleton': BbSkeleton;
  }
}
