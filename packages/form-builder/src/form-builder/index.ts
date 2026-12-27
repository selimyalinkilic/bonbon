import { define } from 'bonbon-ui/internal';

import { BbFormBuilder } from './class.js';

define('bb-form-builder', BbFormBuilder);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-form-builder': BbFormBuilder;
  }
}
