import { define } from '../../internal/define.js';

import { BbSticker } from './class.js';

define('bb-sticker', BbSticker);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-sticker': BbSticker;
  }
}
