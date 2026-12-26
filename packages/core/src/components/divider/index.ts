import { define } from '../../internal/define.js';

import { BbDivider } from './class.js';

define('bb-divider', BbDivider);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-divider': BbDivider;
  }
}
