import '../menu/index.js';
import { define } from '../../internal/define.js';

import { BbContextMenu } from './class.js';

define('bb-context-menu', BbContextMenu);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-context-menu': BbContextMenu;
  }
}
