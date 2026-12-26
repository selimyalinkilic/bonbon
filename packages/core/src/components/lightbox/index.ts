import { define } from '../../internal/define.js';

import { BbLightbox } from './class.js';

define('bb-lightbox', BbLightbox);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-lightbox': BbLightbox;
  }
}
