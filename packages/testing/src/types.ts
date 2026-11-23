/** Shared vocabularies of the test contract (plan section 11.1 and section 3). */

/** Fixed `data-state` vocabulary. Component helpers narrow this per component. */
export type BbStateValue =
  | 'on'
  | 'off'
  | 'checked'
  | 'unchecked'
  | 'indeterminate'
  | 'open'
  | 'closed'
  | 'active'
  | 'inactive'
  | 'selected'
  | 'unselected'
  | 'valid'
  | 'invalid'
  | 'idle'
  | 'loading'
  | 'complete'
  | 'ready'
  | 'missing'
  | 'light'
  | 'dark'
  | 'system';

/** `data-motion` characters; `mechanical` is the default (attribute absent). */
export type BbMotion = 'mechanical' | 'soft' | 'calm' | 'reduced';
export type BbTheme = 'light' | 'dark' | 'system';
export type BbAccent = 'lilac' | 'mint' | 'peach' | 'sky' | 'butter' | 'pink';
export type BbCloseMethod = 'click' | 'escape';
