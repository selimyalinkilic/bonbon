/**
 * CSS motion primitives (PLAN section 3.2) as Lit `css` fragments.
 *
 * They act on the component's `base` part (`[part~='base']`) or on elements carrying the class
 * named in each comment, and only read `--bb-dur*`, `--bb-ease*`, `--bb-distance`, `--bb-stagger`
 * and `--bb-depth`, so all four `data-motion` characters work without extra code.
 * Matching global classes live in `styles/motion.css` (light DOM).
 */
export { press } from './primitives/press.js';
export { lift } from './primitives/lift.js';
export { pop } from './primitives/pop.js';
export { springOpen } from './primitives/spring-open.js';
export { springClose } from './primitives/spring-close.js';
export { springSize } from './primitives/spring-size.js';
export { slideIndicator } from './primitives/slide-indicator.js';
export { stagger } from './primitives/stagger.js';
export { enter } from './primitives/enter.js';
export { shimmer } from './primitives/shimmer.js';
export { shake } from './primitives/shake.js';
export { drawOn } from './primitives/draw-on.js';
