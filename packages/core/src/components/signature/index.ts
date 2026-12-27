import { define } from '../../internal/define.js';

import { BbSignature } from './class.js';

define('bb-signature', BbSignature);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-signature': BbSignature;
  }
}
