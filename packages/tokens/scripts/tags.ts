/**
 * Placeholder styles for `bb-*` elements that are not upgraded yet, so the page does not shift when
 * the definitions load. `hidden` tags are closed or floating until upgraded; the rest reserve their
 * approximate resting size. Update the list when a component is added.
 */
export interface TagPlaceholder {
  tag: string;
  display: 'inline-block' | 'block' | 'inline-flex' | 'none';
  minInline?: string;
  minBlock?: string;
}

export const TAGS: TagPlaceholder[] = [
  // Tier 1
  { tag: 'bb-button', display: 'inline-block', minInline: '5rem', minBlock: '2.75rem' },
  { tag: 'bb-switch', display: 'inline-block', minInline: '3.5rem', minBlock: '2rem' },
  { tag: 'bb-checkbox', display: 'inline-block', minInline: '1.75rem', minBlock: '1.75rem' },
  { tag: 'bb-radio', display: 'inline-block', minInline: '1.75rem', minBlock: '1.75rem' },
  { tag: 'bb-radio-group', display: 'block', minBlock: '2.75rem' },
  { tag: 'bb-segmented', display: 'inline-block', minInline: '8rem', minBlock: '2.75rem' },
  { tag: 'bb-segment', display: 'inline-block', minInline: '3rem', minBlock: '2.5rem' },
  { tag: 'bb-accordion', display: 'block', minBlock: '3.5rem' },
  { tag: 'bb-accordion-item', display: 'block', minBlock: '3.5rem' },
  { tag: 'bb-dialog', display: 'none' },
  { tag: 'bb-drawer', display: 'none' },
  { tag: 'bb-tabs', display: 'block', minBlock: '3rem' },
  { tag: 'bb-tab', display: 'inline-block', minInline: '4rem', minBlock: '2.5rem' },
  { tag: 'bb-tab-panel', display: 'block' },
  { tag: 'bb-tooltip', display: 'none' },
  { tag: 'bb-input', display: 'block', minBlock: '2.75rem' },
  { tag: 'bb-textarea', display: 'block', minBlock: '5rem' },
  { tag: 'bb-number-field', display: 'inline-block', minInline: '10rem', minBlock: '2.75rem' },
  { tag: 'bb-slider', display: 'inline-block', minInline: '10rem', minBlock: '2.75rem' },
  { tag: 'bb-file-drop', display: 'inline-block', minInline: '10rem', minBlock: '8rem' },
  { tag: 'bb-combobox', display: 'inline-block', minInline: '10rem', minBlock: '2.75rem' },
  { tag: 'bb-select', display: 'block', minBlock: '2.75rem' },
  { tag: 'bb-option', display: 'none' },
  { tag: 'bb-menu', display: 'inline-block', minBlock: '2.75rem' },
  { tag: 'bb-menu-item', display: 'none' },
  { tag: 'bb-popover', display: 'inline-block', minBlock: '2.75rem' },
  { tag: 'bb-toast', display: 'none' },
  { tag: 'bb-toast-region', display: 'none' },
  { tag: 'bb-badge', display: 'inline-block', minInline: '2rem', minBlock: '1.5rem' },
  { tag: 'bb-masked-input', display: 'inline-block', minInline: '20rem', minBlock: '3rem' },
  { tag: 'bb-password-input', display: 'inline-block', minInline: '20rem', minBlock: '3rem' },
  { tag: 'bb-pin-input', display: 'inline-block', minInline: '16rem', minBlock: '3rem' },
  { tag: 'bb-phone-input', display: 'inline-block', minInline: '20rem', minBlock: '3rem' },
  { tag: 'bb-country-select', display: 'inline-block', minInline: '18rem', minBlock: '3rem' },
  { tag: 'bb-tag-input', display: 'inline-block', minInline: '20rem', minBlock: '3rem' },
  { tag: 'bb-pagination', display: 'block', minBlock: '2.75rem' },
  { tag: 'bb-breadcrumbs', display: 'block', minBlock: '1.75rem' },
  { tag: 'bb-stepper', display: 'block', minBlock: '4.5rem' },
  { tag: 'bb-step', display: 'block', minBlock: '4.5rem' },
  { tag: 'bb-celebrate', display: 'inline-block' },
  { tag: 'bb-calendar', display: 'inline-block', minInline: '20rem', minBlock: '24rem' },
  { tag: 'bb-date-picker', display: 'block', minInline: '18rem', minBlock: '4.5rem' },
  { tag: 'bb-color-picker', display: 'block', minInline: '18rem', minBlock: '4.5rem' },
  { tag: 'bb-chip', display: 'inline-block', minInline: '3rem', minBlock: '2rem' },
  { tag: 'bb-avatar', display: 'inline-block', minInline: '2.75rem', minBlock: '2.75rem' },
  { tag: 'bb-avatar-group', display: 'inline-block', minBlock: '2.75rem' },
  { tag: 'bb-alert', display: 'block', minBlock: '3rem' },
  { tag: 'bb-skeleton', display: 'block', minBlock: '1rem' },
  { tag: 'bb-divider', display: 'block', minBlock: '2px' },
  { tag: 'bb-kbd', display: 'inline-block', minInline: '1.5em' },
  { tag: 'bb-card', display: 'block', minBlock: '4rem' },
  { tag: 'bb-progress', display: 'block', minBlock: '0.75rem' },
  { tag: 'bb-loading-dots', display: 'inline-block', minInline: '2.5rem', minBlock: '1rem' },
  { tag: 'bb-icon', display: 'inline-block', minInline: '1.25em', minBlock: '1.25em' },
  { tag: 'bb-theme-toggle', display: 'inline-block', minInline: '2.75rem', minBlock: '2.75rem' },
];
