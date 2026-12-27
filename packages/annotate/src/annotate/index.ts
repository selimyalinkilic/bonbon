import { define } from 'bonbon-ui/internal';

import { BbAnnotate } from './class.js';

define('bb-annotate', BbAnnotate);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-annotate': BbAnnotate;
  }
}
