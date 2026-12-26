import { define } from '../../internal/define.js';

import { BbPinInput } from './class.js';

define('bb-pin-input', BbPinInput);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-pin-input': BbPinInput;
  }
}
