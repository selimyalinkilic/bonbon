/**
 * The `data-state` vocabulary. Every `@state` value of every element must be a key here, and the
 * Testing page of the docs lists the same keys (a test keeps the two in step).
 *
 * A value names what the element reports, and where there is one, the ARIA attribute it mirrors.
 * "Chosen" has several words on purpose, each tied to the role that owns it:
 * checkbox and radio say checked/unchecked (aria-checked), a switch says on/off, a segment, tab and
 * tab panel say active/inactive, a listbox option says selected/unselected (aria-selected).
 * Add a word only when none of these says what the element means.
 */
export interface StateWord {
  /** What the value means. */
  means: string;
  /** The ARIA attribute or platform state it mirrors, when there is one. */
  mirrors?: string;
}

export const STATE_DICTIONARY: Readonly<Record<string, StateWord>> = {
  idle: {
    means: 'Nothing to report: the resting value of an element with no steady state of its own.',
  },
  open: { means: 'Shown or expanded.', mirrors: 'aria-expanded, popover' },
  closed: { means: 'Hidden or collapsed.', mirrors: 'aria-expanded, popover' },
  checked: { means: 'Chosen (checkbox, radio).', mirrors: 'aria-checked' },
  unchecked: { means: 'Not chosen (checkbox, radio).', mirrors: 'aria-checked' },
  indeterminate: {
    means: 'Mixed (checkbox) or of unknown length (progress).',
    mirrors: 'aria-checked="mixed", aria-valuenow absent',
  },
  on: { means: 'A switch that is turned on.', mirrors: 'aria-checked on role=switch' },
  off: { means: 'A switch that is turned off.', mirrors: 'aria-checked on role=switch' },
  active: {
    means: 'The current segment, tab or tab panel.',
    mirrors: 'aria-checked, aria-selected',
  },
  inactive: {
    means: 'A segment, tab or tab panel that is not current.',
    mirrors: 'aria-checked, aria-selected',
  },
  selected: { means: 'The chosen option of a list.', mirrors: 'aria-selected' },
  unselected: { means: 'An option of a list that is not chosen.', mirrors: 'aria-selected' },
  loading: { means: 'Work is under way.', mirrors: 'aria-busy' },
  complete: { means: 'The work finished (progress).' },
  valid: { means: 'The value passes validation.', mirrors: 'aria-invalid=false' },
  invalid: { means: 'The value fails validation.', mirrors: 'aria-invalid=true' },
  ready: { means: 'The resource (an icon) resolved and is drawn.' },
  missing: { means: 'The resource (an icon) could not be found.' },
  light: { means: 'The light theme is active (theme toggle).' },
  dark: { means: 'The dark theme is active (theme toggle).' },
  system: { means: 'The theme follows the system (theme toggle).' },
};

/** An `@state` entry that says the element keeps no state, as in `none (the selection is ...)`. */
export const isNoState = (entry: string): boolean => /^none\b/.test(entry);
