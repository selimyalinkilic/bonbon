import { define } from '../../internal/define.js';

import { BbTextarea } from './class.js';

define('bb-textarea', BbTextarea);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-textarea': BbTextarea;
  }
}
