import { define } from '../../internal/define.js';

import { BbCard } from './class.js';

define('bb-card', BbCard);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-card': BbCard;
  }
}
