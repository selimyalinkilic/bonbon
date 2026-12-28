import { define } from 'bonbon-ui/internal';

import { BbHotspots } from './class.js';

define('bb-hotspots', BbHotspots);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-hotspots': BbHotspots;
  }
}
