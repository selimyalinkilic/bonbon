import { define } from '../../internal/define.js';

import { BbMarquee } from './class.js';

define('bb-marquee', BbMarquee);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-marquee': BbMarquee;
  }
}
