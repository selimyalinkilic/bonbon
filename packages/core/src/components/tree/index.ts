import { define } from '../../internal/define.js';

import { BbTree, BbTreeItem } from './class.js';

define('bb-tree', BbTree);
define('bb-tree-item', BbTreeItem);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-tree': BbTree;
    'bb-tree-item': BbTreeItem;
  }
}
