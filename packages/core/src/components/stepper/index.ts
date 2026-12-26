import { define } from '../../internal/define.js';

import { BbStep, BbStepper } from './class.js';

define('bb-stepper', BbStepper);
define('bb-step', BbStep);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-stepper': BbStepper;
    'bb-step': BbStep;
  }
}
