import { define } from '../../internal/define.js';

import { BbInput } from './class.js';

define('bb-input', BbInput);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-input': BbInput;
  }
}
