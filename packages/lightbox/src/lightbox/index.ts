import { define } from 'bonbon-ui/internal';

import { BbLightbox } from './class.js';

define('bb-lightbox', BbLightbox);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-lightbox': BbLightbox;
  }
}
