import { define } from '../../internal/define.js';

import { BbBadge } from './class.js';

define('bb-badge', BbBadge);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-badge': BbBadge;
  }
}
