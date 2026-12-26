import { define } from '../../internal/define.js';

import { BbFieldGroup } from './class.js';

define('bb-field-group', BbFieldGroup);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-field-group': BbFieldGroup;
  }
}
