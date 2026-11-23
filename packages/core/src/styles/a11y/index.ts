import type { CSSResult } from 'lit';

import { forcedColorsStyles } from './forced-colors.js';
import { prefersContrastStyles } from './prefers-contrast.js';
import { targetSizeStyles } from './target-size.js';

export { forcedColorsStyles } from './forced-colors.js';
export { prefersContrastStyles } from './prefers-contrast.js';
export { MIN_TARGET_PX, targetSizeStyles } from './target-size.js';

/** All a11y sheets, spread into `BonbonElement.styles`. Constructable per shadow root; never adopted by the document. */
export const a11ySheets: readonly CSSResult[] = [
  targetSizeStyles,
  prefersContrastStyles,
  forcedColorsStyles,
];
