import { define } from '../../internal/define.js';

import { BbFooter, BbFooterGroup } from './class.js';

define('bb-footer', BbFooter);
define('bb-footer-group', BbFooterGroup);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-footer': BbFooter;
    'bb-footer-group': BbFooterGroup;
  }
}
