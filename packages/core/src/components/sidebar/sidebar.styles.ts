import { css } from 'lit';

const HIDE = css`
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

export const styles = css`
  :host {
    display: block;
    block-size: 100%;
    inline-size: var(--bb-sidebar-size, 16rem);
    flex: none;
  }
  :host([collapsed]) {
    inline-size: 4.5rem;
  }
  :host([data-narrow]) {
    display: contents;
  }
  [part~='nav'] {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    block-size: 100%;
    border-inline-end: var(--bb-line-width, 2px) solid var(--bb-line);
    background: var(--bb-surface);
    color: var(--bb-ink);
  }
  :host([data-narrow]) [part~='nav'] {
    border: 0;
    background: none;
  }
  [part~='header'],
  [part~='footer'] {
    flex: none;
    overflow: clip;
  }
  slot[name='header']::slotted(*),
  slot[name='footer']::slotted(*) {
    /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
    padding: var(--bb-space-4) !important;
  }
  [part~='content'] {
    flex: 1;
    min-block-size: 0;
    overflow: hidden auto;
    padding: var(--bb-space-3);
  }
  :host([data-narrow]) [part~='content'] {
    overflow: visible;
    padding-inline: 0;
  }
  [part~='toggle'] {
    display: grid;
    place-items: center;
    flex: none;
    align-self: flex-end;
    margin: var(--bb-space-3);
    padding: 0;
    inline-size: 36px;
    block-size: 36px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    cursor: pointer;
  }
  [part~='toggle'] svg {
    inline-size: 20px;
    block-size: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  :host([collapsed]) [part~='toggle'] {
    align-self: center;
  }
  :host([collapsed]) [part~='toggle'] svg {
    rotate: 180deg;
  }
  :host(:dir(rtl)) [part~='toggle'] svg {
    scale: -1 1;
  }
  @media (hover: hover) {
    [part~='toggle']:hover {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  /* Before the upgrade a phone would show the wide sidebar for a moment. */
  @media (max-width: 47.99rem) {
    :host(:not([data-narrow])) {
      display: none;
    }
  }
`;

export const itemStyles = css`
  :host {
    display: block;
  }
  [part~='base'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: 40px;
    margin: 0;
    padding: var(--bb-space-2) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid transparent;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: var(--bb-ink);
    font: var(--bb-text-label);
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    transition: background-color var(--bb-dur-fade) var(--bb-ease-calm);
  }
  [part~='base']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 1px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    --bb-shadow-small: none;
  }
  @media (hover: hover) {
    [part~='base']:hover:not(:disabled) {
      background: color-mix(in srgb, var(--bb-accent) 35%, transparent);
    }
  }
  :host([current]) [part~='base'],
  :host([current]) [part~='base']:hover {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
  }
  :host([disabled]) [part~='base'] {
    opacity: 0.45;
    cursor: not-allowed;
  }
  [part~='label'] {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
    animation: show var(--bb-dur) var(--bb-ease-calm);
  }
  slot[name='icon']::slotted(*) {
    flex: none;
  }
  :host([data-folded]) {
    position: relative;
  }
  :host([data-folded]) [part~='base'] {
    justify-content: center;
    padding-inline: 0;
  }
  :host([data-folded]) [part~='label'] {
    ${HIDE}
  }
  :host([data-folded]) slot[name='end'] {
    display: none;
  }
  @keyframes show {
    from {
      opacity: 0;
    }
  }
  @media (forced-colors: active) {
    :host([current]) [part~='base'] {
      border-color: Highlight;
      border-width: 4px;
    }
  }
`;

export const groupStyles = css`
  :host {
    display: block;
    margin-block-end: var(--bb-space-4);
  }
  [part~='label'] {
    padding: var(--bb-space-2) var(--bb-space-3);
    font: var(--bb-text-eyebrow);
    letter-spacing: var(--bb-tracking-eyebrow);
    color: var(--bb-ink-2);
  }
  :host([data-folded]) [part~='label'] {
    position: relative;
    margin: var(--bb-space-2) var(--bb-space-3);
    padding: 0;
    border-block-start: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  :host([data-folded]) [part~='label'] span {
    ${HIDE}
  }
`;
