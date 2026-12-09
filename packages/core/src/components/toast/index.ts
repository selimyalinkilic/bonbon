import { define } from '../../internal/define.js';

import { BbToast, BbToastRegion } from './class.js';

define('bb-toast-region', BbToastRegion);
define('bb-toast', BbToast);

export * from './class.js';
export * from './toast-api.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-toast-region': BbToastRegion;
    'bb-toast': BbToast;
  }
}
