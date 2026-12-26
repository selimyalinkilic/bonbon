import { css } from 'lit';

export const styles = css`
  :host {
    /* Chip heights sit between the --bb-space-* steps; override with --bb-chip-block-size. */
    --_h: var(--bb-chip-block-size, 34px);
    display: inline-block;
    max-inline-size: 100%;
    vertical-align: middle;
  }
  :host([size='sm']) {
    --_h: var(--bb-chip-block-size, 28px);
  }
  [part~='base'] {
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-1);
    max-inline-size: 100%;
    min-block-size: var(--_h);
    padding-inline: var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    font: var(--bb-text-label);
    font-size: 14px;
  }
  :host([size='sm']) [part~='base'] {
    padding-inline: var(--bb-space-2);
    font-size: 12px;
  }
  :host([variant='neutral']) [part~='base'] {
    background: var(--bb-surface);
    color: var(--bb-ink);
  }
  :host([removable]) [part~='base'] {
    padding-inline-end: 2px;
  }
  .text {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part~='remove'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: calc(var(--_h) - 8px);
    block-size: calc(var(--_h) - 8px);
    min-inline-size: 24px;
    min-block-size: 24px;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: transparent;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }
  /* In the color of the text: the ink of a dark theme would vanish on a pastel. */
  [part~='remove']:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -2px;
  }
  [part~='remove'] svg {
    inline-size: 14px;
    block-size: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  @media (hover: hover) {
    [part~='remove']:hover svg {
      rotate: 90deg;
    }
  }
  :host([data-removing]) {
    pointer-events: none;
  }
  :host([data-removing]) [part~='base'] {
    scale: 0.6;
    opacity: 0;
    transition:
      scale calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  @media (forced-colors: active) {
    [part~='base'] {
      border-color: CanvasText;
    }
  }
`;
