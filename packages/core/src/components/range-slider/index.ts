import { define } from '../../internal/define.js';

import { BbRangeSlider } from './class.js';

define('bb-range-slider', BbRangeSlider);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-range-slider': BbRangeSlider;
  }
}
