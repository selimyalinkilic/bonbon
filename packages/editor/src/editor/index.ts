import 'bonbonui/toolbar';
import { define } from 'bonbonui/internal';

import { BbEditor } from './class.js';

define('bb-editor', BbEditor);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-editor': BbEditor;
  }
}
