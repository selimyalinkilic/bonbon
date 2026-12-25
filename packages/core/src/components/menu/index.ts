import { define } from '../../internal/define.js';

import { BbMenu, BbMenuItem } from './class.js';

define('bb-menu-item', BbMenuItem);
define('bb-menu', BbMenu);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-menu': BbMenu;
    'bb-menu-item': BbMenuItem;
  }
}
