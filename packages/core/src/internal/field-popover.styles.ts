import { unsafeCSS } from 'lit';

import { listStyles } from '../components/select/list.styles.js';

/** The unfolding box of bb-select for the part `popover`, around something that is no list. */
export const popoverStyles = unsafeCSS(listStyles.cssText.replaceAll('listbox', 'popover'));
