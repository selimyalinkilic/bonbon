import { define } from '../../internal/define.js';

import { BbHoverCard } from './class.js';

define('bb-hover-card', BbHoverCard);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-hover-card': BbHoverCard;
  }
}
