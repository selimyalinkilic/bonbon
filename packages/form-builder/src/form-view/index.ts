import { define } from 'bonbon-ui/internal';

import { BbFormView } from './class.js';

define('bb-form-view', BbFormView);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-form-view': BbFormView;
  }
}
