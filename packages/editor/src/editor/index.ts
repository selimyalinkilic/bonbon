import 'bonbon-ui/toolbar';
import { define } from 'bonbon-ui/internal';

import { BbEditor } from './class.js';

define('bb-editor', BbEditor);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-editor': BbEditor;
  }
}
