import { define } from '../../internal/define.js';

import { BbToggleGroup, BbToolbar } from './class.js';

define('bb-toolbar', BbToolbar);
define('bb-toggle-group', BbToggleGroup);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-toolbar': BbToolbar;
    'bb-toggle-group': BbToggleGroup;
  }
}
