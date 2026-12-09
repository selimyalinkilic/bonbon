import { define } from '../../internal/define.js';

import { BbTooltip } from './class.js';

define('bb-tooltip', BbTooltip);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-tooltip': BbTooltip;
  }
}
