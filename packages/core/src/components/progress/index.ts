import { define } from '../../internal/define.js';

import { BbProgress } from './class.js';

define('bb-progress', BbProgress);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-progress': BbProgress;
  }
}
