import { define } from '../../internal/define.js';

import { BbAudio } from './class.js';

define('bb-audio', BbAudio);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-audio': BbAudio;
  }
}
