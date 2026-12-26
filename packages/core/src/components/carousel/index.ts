import { define } from '../../internal/define.js';

import { BbCarousel } from './class.js';

define('bb-carousel', BbCarousel);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-carousel': BbCarousel;
  }
}
