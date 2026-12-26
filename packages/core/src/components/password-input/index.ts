import { define } from '../../internal/define.js';

import { BbPasswordInput } from './class.js';

define('bb-password-input', BbPasswordInput);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-password-input': BbPasswordInput;
  }
}
