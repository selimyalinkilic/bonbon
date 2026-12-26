import { define } from 'bonbon-ui/internal';

import { BbLineChart } from './class.js';

define('bb-line-chart', BbLineChart);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-line-chart': BbLineChart;
  }
}
