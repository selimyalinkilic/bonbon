import { define } from '../../internal/define.js';

import { Bb{{Name}} } from './class.js';

define('{{tag}}', Bb{{Name}});

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    '{{tag}}': Bb{{Name}};
  }
}
