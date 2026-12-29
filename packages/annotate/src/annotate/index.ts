import { define } from 'bonbonui/internal';

import { BbAnnotate } from './class.js';

define('bb-annotate', BbAnnotate);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-annotate': BbAnnotate;
  }
}
