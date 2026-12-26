import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    /* The container below has no width of its own, so a flex row would squeeze it to nothing. */
    inline-size: 100%;
    font: var(--bb-text-label);
    color: var(--bb-ink);
  }
  :host([sticky]) {
    position: sticky;
    inset-block-start: 0;
    z-index: 10;
  }
  :host([sticky][floating]) {
    inset-block-start: var(--bb-space-3);
  }
  .box {
    container-type: inline-size;
  }
  [part~='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-3) var(--bb-space-4);
    min-block-size: 64px;
    padding: var(--bb-space-2) var(--bb-space-5);
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
    background: var(--bb-surface);
  }
  :host([floating]) [part~='base'] {
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-lg);
    box-shadow: var(--bb-shadow-rest);
  }
  [part~='brand'] {
    flex: none;
    max-inline-size: 100%;
    font: var(--bb-text-title);
    font-size: 22px;
    line-height: 1.2;
  }
  [part~='brand'] ::slotted(a) {
    color: inherit;
    text-decoration: none;
  }
  [part~='links'] {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-1);
    min-inline-size: 0;
  }
  [part~='links'] ::slotted(a) {
    display: flex;
    align-items: center;
    min-block-size: 40px;
    /* A reset such as "* { padding: 0 }" on the page would beat a plain rule for slotted content. */
    padding-inline: var(--bb-space-3) !important;
    border-radius: var(--bb-radius-sm);
    color: inherit;
    text-decoration: none;
    transition: background-color var(--bb-dur-fade) var(--bb-ease-calm);
  }
  @media (hover: hover) {
    [part~='links'] ::slotted(a:hover) {
      background: color-mix(in srgb, var(--bb-accent) 35%, transparent);
    }
  }
  [part~='links'] ::slotted(a:focus-visible) {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 0;
  }
  [part~='links'] ::slotted(a[aria-current='page']) {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    text-decoration: underline 2px;
    text-underline-offset: 0.3em;
  }
  [part~='end'] {
    flex: none;
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
    margin-inline-start: auto;
  }
  [part~='toggle'] {
    display: none;
    place-items: center;
    flex: none;
    order: 2;
    margin: 0;
    padding: 0;
    inline-size: 44px;
    block-size: 44px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }
  [part~='toggle']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    [part~='toggle']:hover {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  svg {
    inline-size: 24px;
    block-size: 24px;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  path {
    transform-origin: 50% 50%;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      rotate var(--bb-dur) var(--bb-ease);
  }
  :host([open]) path:first-child {
    translate: 0 4px;
    rotate: 45deg;
  }
  :host([open]) path:last-child {
    translate: 0 -4px;
    rotate: -45deg;
  }
  /* The width of the bar, not of the page: it also works in a frame or beside a sidebar. */
  @container (width < 36rem) {
    [part~='base'] {
      padding-inline: var(--bb-space-4);
    }
    [part~='toggle'] {
      display: grid;
    }
    [part~='end'] {
      order: 1;
    }
    [part~='links'] {
      display: none;
      flex: 0 0 100%;
      order: 3;
      flex-direction: column;
      padding-block: var(--bb-space-2);
      border-block-start: var(--bb-line-width, 2px) solid var(--bb-line);
    }
    :host([open]) [part~='links'] {
      display: flex;
      animation: show var(--bb-dur-fade) var(--bb-ease-calm);
    }
    [part~='links'] ::slotted(a) {
      min-block-size: 44px;
    }
  }
  @keyframes show {
    from {
      opacity: 0;
    }
  }
`;
