/** Story helper (not part of the library build output): defines `bb-icon` and registers every icon. */
import * as icons from '@bonbon-ui/icons';

import { define } from '../../internal/define.js';
import { registerIcons } from '../../internal/icon.js';

import { BbIcon } from './class.js';

/**
 * Call from a story. A bare `import './index.js'` is dropped by bundlers because the package marks
 * `src` as side-effect free, so the stories define the element and register icons explicitly.
 */
export function setupIconDemo(): void {
  define('bb-icon', BbIcon);
  registerIcons(icons as unknown as Record<string, { name: string; body: string }>);
}
