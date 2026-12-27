import { define } from '../../internal/define.js';

import { BbTour, BbTourStep } from './class.js';

define('bb-tour', BbTour);
define('bb-tour-step', BbTourStep);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-tour': BbTour;
    'bb-tour-step': BbTourStep;
  }
}
