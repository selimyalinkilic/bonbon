import { define } from '../../internal/define.js';

import { BbCommand } from './class.js';

define('bb-command', BbCommand);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-command': BbCommand;
  }
}
