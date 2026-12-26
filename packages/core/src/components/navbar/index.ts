import { define } from '../../internal/define.js';

import { BbNavbar } from './class.js';

define('bb-navbar', BbNavbar);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-navbar': BbNavbar;
  }
}
