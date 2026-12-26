import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
    vertical-align: middle;
  }
  /* Size knobs: the brand-book button metrics (13/20, 9/14, 16/28 padding; 15/13/17 type) sit
     between the --bb-space-* steps, so they stay component-level; values on the scale use tokens.
     Override with --bb-button-padding-block, --bb-button-padding-inline, --bb-button-font-size. */
  [part~='base'] {
    --_pad-block: 13px;
    --_pad-inline: 20px;
    --_font-size: 15px;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: 24px;
    margin: 0;
    padding-block: var(--bb-button-padding-block, var(--_pad-block));
    padding-inline: var(--bb-button-padding-inline, var(--_pad-inline));
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    font: var(--bb-text-label);
    font-size: var(--bb-button-font-size, var(--_font-size));
    line-height: 1;
    letter-spacing: var(--bb-tracking-label);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    box-shadow: var(--bb-shadow-rest);
    transition-property: translate, box-shadow, opacity;
  }
  :host([size='sm']) [part~='base'] {
    --_pad-block: 9px;
    --_pad-inline: 14px;
    --_font-size: 13px;
  }
  :host([size='lg']) [part~='base'] {
    --_pad-block: var(--bb-space-4);
    --_pad-inline: 28px;
    --_font-size: 17px;
  }
  :host([variant='ghost']) [part~='base'] {
    background: var(--bb-surface);
    color: var(--bb-ink);
  }
  :host([variant='danger']) [part~='base'] {
    background: var(--bb-pink);
    color: var(--bb-on-pastel);
  }
  [part~='base']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    --bb-shadow-rest: none;
    --bb-shadow-hover: none;
  }
  [part~='start'],
  [part~='end'] {
    display: inline-flex;
    align-items: center;
  }
  /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
  ::slotted([slot='start']) {
    margin-inline-end: var(--bb-space-2) !important;
  }
  ::slotted([slot='end']) {
    margin-inline-start: var(--bb-space-2) !important;
  }
  [part~='label'] {
    display: inline-block;
  }
  [part~='start'],
  [part~='label'],
  [part~='end'] {
    transition: opacity var(--bb-dur-fade) var(--bb-ease-exit);
  }

  /* Toggle on: rests in the pressed position. */
  :host([data-pressed='on']) [part~='base'] {
    translate: var(--bb-depth) var(--bb-depth);
    box-shadow: var(--bb-shadow-pressed);
  }

  /* Without a color of its own it takes the accent, so that on and off are easy to tell apart. */
  :host([variant='ghost'][data-pressed='on']) [part~='base'] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }

  /* Loading: label fades out, the dots pop in; focusable but inert, no motion. */
  [part~='spinner'] {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
  }
  :host([data-state='loading']) [part~='start'],
  :host([data-state='loading']) [part~='label'],
  :host([data-state='loading']) [part~='end'] {
    opacity: 0;
  }
  :host([data-state='loading']) [part~='base'] {
    cursor: progress;
  }

  /* Disabled and loading never move. Declared after the press primitive so they win. */
  :host([disabled]) [part~='base'],
  :host([data-state='loading']) [part~='base'] {
    translate: none;
    box-shadow: var(--bb-shadow-rest);
  }
  :host([disabled]) [part~='base'] {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
