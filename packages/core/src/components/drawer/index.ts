import { define } from '../../internal/define.js';

import { BbDrawer } from './class.js';

define('bb-drawer', BbDrawer);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-drawer': BbDrawer;
  }
}
