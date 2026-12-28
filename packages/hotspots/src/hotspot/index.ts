import { define } from 'bonbon-ui/internal';

import { BbHotspot } from './class.js';

define('bb-hotspot', BbHotspot);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-hotspot': BbHotspot;
  }
}
