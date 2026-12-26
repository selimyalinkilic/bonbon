import { define } from 'bonbon-ui/internal';

import { BbBarChart } from './class.js';

define('bb-bar-chart', BbBarChart);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-bar-chart': BbBarChart;
  }
}
