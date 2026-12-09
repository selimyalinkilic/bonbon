import { define } from '../../internal/define.js';

import { BbTab, BbTabPanel, BbTabs } from './class.js';

define('bb-tabs', BbTabs);
define('bb-tab', BbTab);
define('bb-tab-panel', BbTabPanel);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-tabs': BbTabs;
    'bb-tab': BbTab;
    'bb-tab-panel': BbTabPanel;
  }
}
