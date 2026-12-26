import { define } from '../../internal/define.js';

import { BbSidebar, BbSidebarGroup, BbSidebarItem } from './class.js';

define('bb-sidebar-item', BbSidebarItem);
define('bb-sidebar-group', BbSidebarGroup);
define('bb-sidebar', BbSidebar);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-sidebar-item': BbSidebarItem;
    'bb-sidebar-group': BbSidebarGroup;
    'bb-sidebar': BbSidebar;
  }
}
