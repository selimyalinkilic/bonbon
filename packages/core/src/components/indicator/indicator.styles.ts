import { css } from 'lit';

import { srOnly } from '../../styles/sr-only.js';

export const styles = css`
  :host {
    --_dir: 1;
    display: inline-block;
    max-inline-size: 100%;
    vertical-align: middle;
  }
  :host(:dir(rtl)) {
    --_dir: -1;
  }
  [part~='base'] {
    --_in: 0%;
    position: relative;
  }
  /* The edge of a circle is 14.6% inside the corner of its box. */
  :host([round]) [part~='base'] {
    --_in: 14.6%;
  }
  /* Moved out by half of its own size: its middle lies on the corner, whatever is in it. */
  .corner {
    --_x: 50%;
    --_y: -50%;
    position: absolute;
    inset-block-start: var(--_in);
    inset-inline-end: var(--_in);
    z-index: 1;
    translate: calc(var(--_x) * var(--_dir)) var(--_y);
    pointer-events: none;
  }
  :host([placement^='bottom']) .corner {
    --_y: 50%;
    inset-block: auto var(--_in);
  }
  :host([placement$='start']) .corner {
    --_x: -50%;
    inset-inline: var(--_in) auto;
  }
  [part~='badge'] {
    display: grid;
    place-items: center;
    min-inline-size: 22px;
    block-size: 22px;
    padding-inline: 5px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-pink);
    color: var(--bb-on-pastel);
    font: var(--bb-text-label);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    white-space: nowrap;
  }
  :host([dot]) [part~='badge'] {
    min-inline-size: 14px;
    block-size: 14px;
    padding: 0;
  }
  [part~='badge'][data-popping] {
    animation: bb-indicator-pop var(--bb-dur) var(--bb-ease);
  }
  @keyframes bb-indicator-pop {
    from {
      scale: 0.6;
    }
  }
  .sr {
    ${srOnly}
  }
  @media (prefers-reduced-motion: reduce) {
    [part~='badge'][data-popping] {
      animation: none;
    }
  }
`;
