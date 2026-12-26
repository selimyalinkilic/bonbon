import { define } from '../../internal/define.js';

import { BbBreadcrumbs } from './class.js';

define('bb-breadcrumbs', BbBreadcrumbs);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-breadcrumbs': BbBreadcrumbs;
  }
}
