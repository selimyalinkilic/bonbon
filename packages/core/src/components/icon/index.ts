import { define } from '../../internal/define.js';

import { BbIcon } from './class.js';

define('bb-icon', BbIcon);

export * from './class.js';
export * from './resolver.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-icon': BbIcon;
  }
}
