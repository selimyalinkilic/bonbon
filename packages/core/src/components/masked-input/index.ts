import { define } from '../../internal/define.js';

import { BbMaskedInput } from './class.js';

define('bb-masked-input', BbMaskedInput);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-masked-input': BbMaskedInput;
  }
}
