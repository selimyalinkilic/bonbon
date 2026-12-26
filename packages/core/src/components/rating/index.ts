import { define } from '../../internal/define.js';

import { BbRating } from './class.js';

define('bb-rating', BbRating);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-rating': BbRating;
  }
}
