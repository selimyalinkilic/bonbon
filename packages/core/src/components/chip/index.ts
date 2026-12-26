import { define } from '../../internal/define.js';

import { BbChip } from './class.js';

define('bb-chip', BbChip);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-chip': BbChip;
  }
}
