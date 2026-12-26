import { define } from '../../internal/define.js';

import { BbCopyButton } from './class.js';

define('bb-copy-button', BbCopyButton);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-copy-button': BbCopyButton;
  }
}
