import { define } from '../../internal/define.js';

import { BbPopover } from './class.js';

define('bb-popover', BbPopover);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-popover': BbPopover;
  }
}
