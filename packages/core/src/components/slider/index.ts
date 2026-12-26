import { define } from '../../internal/define.js';

import { BbSlider } from './class.js';

define('bb-slider', BbSlider);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-slider': BbSlider;
  }
}
