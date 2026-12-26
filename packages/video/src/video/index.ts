import { define } from 'bonbon-ui/internal';

import { BbVideo } from './class.js';

define('bb-video', BbVideo);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-video': BbVideo;
  }
}
