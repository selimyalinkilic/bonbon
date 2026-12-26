import { define } from '../../internal/define.js';

import { BbTimeline, BbTimelineItem } from './class.js';

define('bb-timeline', BbTimeline);
define('bb-timeline-item', BbTimelineItem);

export * from './class.js';

declare global {
  interface HTMLElementTagNameMap {
    'bb-timeline': BbTimeline;
    'bb-timeline-item': BbTimelineItem;
  }
}
