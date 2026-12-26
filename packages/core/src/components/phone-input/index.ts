import { define } from '../../internal/define.js';

import { BbPhoneInput } from './class.js';

define('bb-phone-input', BbPhoneInput);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-phone-input': BbPhoneInput;
  }
}
