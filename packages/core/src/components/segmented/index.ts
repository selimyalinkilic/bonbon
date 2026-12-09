import { define } from '../../internal/define.js';

import { BbSegment, BbSegmented } from './class.js';

define('bb-segmented', BbSegmented);
define('bb-segment', BbSegment);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-segmented': BbSegmented;
    'bb-segment': BbSegment;
  }
}
