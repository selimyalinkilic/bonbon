import { define } from 'bonbonui/internal';

import { BbVideo } from './class.js';

define('bb-video', BbVideo);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-video': BbVideo;
  }
}
