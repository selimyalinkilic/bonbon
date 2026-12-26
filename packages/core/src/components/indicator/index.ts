import { define } from '../../internal/define.js';

import { BbIndicator } from './class.js';

define('bb-indicator', BbIndicator);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-indicator': BbIndicator;
  }
}
