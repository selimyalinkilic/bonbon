import { define } from '../../internal/define.js';

import { BbAccordion, BbAccordionItem } from './class.js';

define('bb-accordion', BbAccordion);
define('bb-accordion-item', BbAccordionItem);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-accordion': BbAccordion;
    'bb-accordion-item': BbAccordionItem;
  }
}
