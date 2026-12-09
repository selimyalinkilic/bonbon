import { define } from '../../internal/define.js';

import { BbDialog } from './class.js';

define('bb-dialog', BbDialog);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-dialog': BbDialog;
  }
}
