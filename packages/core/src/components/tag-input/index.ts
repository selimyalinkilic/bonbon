import { define } from '../../internal/define.js';

import { BbTagInput } from './class.js';

define('bb-tag-input', BbTagInput);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-tag-input': BbTagInput;
  }
}
