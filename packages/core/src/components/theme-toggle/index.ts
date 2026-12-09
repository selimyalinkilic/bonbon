import { define } from '../../internal/define.js';

import { BbThemeToggle } from './class.js';

define('bb-theme-toggle', BbThemeToggle);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-theme-toggle': BbThemeToggle;
  }
}
