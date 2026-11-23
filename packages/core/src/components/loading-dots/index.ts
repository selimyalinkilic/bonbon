import { define } from '../../internal/define.js';

import { BbLoadingDots } from './class.js';

define('bb-loading-dots', BbLoadingDots);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-loading-dots': BbLoadingDots;
  }
}
