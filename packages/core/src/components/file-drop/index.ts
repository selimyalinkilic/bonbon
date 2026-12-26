import { define } from '../../internal/define.js';

import { BbFileDrop } from './class.js';

define('bb-file-drop', BbFileDrop);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-file-drop': BbFileDrop;
  }
}
