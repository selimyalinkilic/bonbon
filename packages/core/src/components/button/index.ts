import { define } from '../../internal/define.js';

import { BbButton } from './class.js';

define('bb-button', BbButton);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-button': BbButton;
  }
}
