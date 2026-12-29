import { define } from 'bonbonui/internal';

import { BbRichText } from './class.js';

define('bb-rich-text', BbRichText);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-rich-text': BbRichText;
  }
}
