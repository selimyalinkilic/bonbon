import { define } from 'bonbon-ui/internal';

import { BbDonutChart } from './class.js';

define('bb-donut-chart', BbDonutChart);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-donut-chart': BbDonutChart;
  }
}
