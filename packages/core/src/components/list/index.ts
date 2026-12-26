import { define } from '../../internal/define.js';

import { BbList, BbListItem } from './class.js';

define('bb-list', BbList);
define('bb-list-item', BbListItem);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-list': BbList;
    'bb-list-item': BbListItem;
  }
}
