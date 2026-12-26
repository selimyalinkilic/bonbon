import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink-2);
  }
  [part~='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }
  ::slotted(*) {
    display: inline-flex;
    align-items: center;
    min-block-size: 28px;
    max-inline-size: 100%;
    overflow-wrap: anywhere;
    color: inherit;
  }
  ::slotted(a) {
    text-decoration-line: underline;
    text-decoration-color: transparent;
    text-underline-offset: 0.25em;
    transition: text-decoration-color calc(var(--bb-dur) * 0.5) var(--bb-ease-exit);
  }
  @media (hover: hover) {
    ::slotted(a:hover) {
      color: var(--bb-ink);
      text-decoration-color: var(--bb-accent);
      text-decoration-thickness: 3px;
    }
  }
  ::slotted(:last-child) {
    color: var(--bb-ink);
    font-weight: 700;
  }
  ::slotted([data-folded]) {
    display: none;
  }
  /* The sign before every entry but the first. */
  ::slotted(:not(:first-child))::before,
  .more::before {
    content: '';
    flex: none;
    box-sizing: border-box;
    inline-size: 0.45em;
    block-size: 0.45em;
    /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
    margin-inline: 0.55em 0.75em !important;
    border: 0 solid var(--bb-ink-2);
    border-block-start-width: 2px;
    border-inline-end-width: 2px;
    rotate: 45deg;
  }
  :host(:dir(rtl)) ::slotted(:not(:first-child))::before,
  :host(:dir(rtl)) .more::before {
    rotate: -45deg;
  }
  :host([separator='slash']) ::slotted(:not(:first-child))::before,
  :host([separator='slash']) .more::before {
    inline-size: 2px;
    block-size: 1em;
    border-width: 0;
    background: var(--bb-ink-2);
    rotate: 20deg;
  }
  :host([separator='dot']) ::slotted(:not(:first-child))::before,
  :host([separator='dot']) .more::before {
    border-width: 0;
    border-radius: 50%;
    background: var(--bb-ink-2);
  }
  .more {
    display: inline-flex;
    align-items: center;
  }
  [part~='more'] {
    display: inline-grid;
    place-items: center;
    min-inline-size: 32px;
    block-size: 28px;
    padding: 0 var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
    color: var(--bb-ink);
    font: var(--bb-text-label);
    line-height: 1;
    cursor: pointer;
  }
  [part~='more']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    [part~='more']:hover {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
`;
