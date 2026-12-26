import { css } from 'lit';

export const styles = css`
  :host {
    /* Sizes sit between the --bb-space-* steps; override with --bb-rating-size. */
    --_size: var(--bb-rating-size, 32px);
    --_on: var(--bb-butter);
    display: inline-block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([size='sm']) {
    --_size: var(--bb-rating-size, 24px);
  }
  :host([size='lg']) {
    --_size: var(--bb-rating-size, 44px);
  }
  :host([data-accent]) {
    --_on: var(--bb-accent);
  }
  [part~='label'] {
    display: block;
    margin-block-end: var(--bb-space-1);
    font: var(--bb-text-label);
  }
  [part~='label']:empty {
    display: none;
  }
  [part~='stars'] {
    display: inline-flex;
  }
  .star {
    position: relative;
    display: block;
    padding: 2px;
    border-radius: var(--bb-radius-sm);
  }
  label.star {
    cursor: pointer;
    touch-action: manipulation;
  }
  input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  svg {
    display: block;
    inline-size: var(--_size);
    block-size: var(--_size);
    overflow: visible;
    pointer-events: none;
    stroke: var(--bb-line);
    stroke-width: 2;
    stroke-linejoin: round;
    transition: scale var(--bb-dur) var(--bb-ease);
  }
  .empty {
    fill: var(--bb-surface);
  }
  .full {
    fill: var(--_on);
    opacity: 0;
    scale: 0.4;
    transform-origin: 50% 50%;
    transition:
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-exit),
      scale var(--bb-dur) var(--bb-ease);
  }
  .star[data-on] .full {
    opacity: 1;
    scale: 1;
  }
  .half .full {
    clip-path: inset(-2px 50% -2px -2px);
  }
  .half svg:dir(rtl) {
    scale: -1 1;
  }
  .star:has(:focus-visible) {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 1px;
  }
  .star:has(:checked) svg {
    scale: 1.12;
  }
  /* Under the pointer the stars show what a click would give. */
  @media (hover: hover) {
    [part~='stars']:not([data-off]):hover .full {
      opacity: 1;
      scale: 1;
    }
    [part~='stars']:not([data-off]) .star:hover ~ .star .full {
      opacity: 0;
      scale: 0.4;
    }
    label.star:hover svg {
      scale: 1.12;
    }
  }
  :host([disabled]) [part~='stars'] {
    opacity: 0.5;
  }
  :host([disabled]) .star {
    cursor: not-allowed;
  }
  [part~='error'] {
    font: var(--bb-text-label);
  }
  [part~='error']:not(:empty) {
    margin-block-start: var(--bb-space-1);
  }
  @media (forced-colors: active) {
    svg {
      stroke: CanvasText;
    }
    .empty {
      fill: Canvas;
    }
    .full {
      fill: Highlight;
    }
  }
`;
