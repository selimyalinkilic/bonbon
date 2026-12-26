import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
  }
  [part~='base'] {
    overflow: clip;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
  }
  :host([plain]) [part~='base'] {
    border: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
  }
`;

export const itemStyles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host(:not(:last-child)) [part~='base'] {
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  [part~='base'] {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
  }
  [part~='row'] {
    flex: 1;
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
    min-inline-size: 0;
    min-block-size: 48px;
    margin: 0;
    padding: var(--bb-space-3) var(--bb-space-4);
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    text-decoration: none;
  }
  a[part~='row'],
  button[part~='row'] {
    cursor: pointer;
    touch-action: manipulation;
  }
  /* Lies behind the whole row, so that it is one area to press, up to and below the end slot. */
  :is(a, button)[part~='row']::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0;
    transition: background-color var(--bb-dur-fade) var(--bb-ease-calm);
  }
  [part~='row']:focus-visible {
    outline: none;
  }
  [part~='row']:focus-visible::before {
    /* Inside: the frame of the list cuts off what is outside. */
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: -5px;
    border-radius: var(--bb-radius-sm);
  }
  @media (hover: hover) {
    :host(:not([current])) :is(a, button):not(:disabled):hover::before {
      background: color-mix(in srgb, var(--bb-accent) 35%, transparent);
    }
  }
  :host([current]) [part~='base'] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  :host([current]) .title {
    font-weight: 700;
  }
  [part~='row']:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .text {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .title {
    display: block;
    font: var(--bb-text-label);
  }
  [part~='description'] {
    display: block;
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  :host([current]) [part~='description'] {
    color: inherit;
  }
  slot[name='start']::slotted(*) {
    flex: none;
  }
  slot[name='end']::slotted(*) {
    flex: none;
    /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
    margin-inline-end: var(--bb-space-4) !important;
  }
  /* These do nothing themselves: a press on them is one on the row. */
  slot[name='end']::slotted(:is(bb-badge, bb-icon, bb-kbd, bb-avatar)) {
    pointer-events: none;
  }
  @media (forced-colors: active) {
    :host([current]) [part~='base'] {
      outline: 3px solid Highlight;
      outline-offset: -3px;
    }
  }
`;
