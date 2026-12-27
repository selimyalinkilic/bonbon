import { define } from '../../internal/define.js';

import { BbQrCode } from './class.js';

define('bb-qr-code', BbQrCode);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-qr-code': BbQrCode;
  }
}
