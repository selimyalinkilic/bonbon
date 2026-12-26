import { css } from 'lit';

/** On top of the bb-input styles, which draw the box, the focus ring and the error. */
export const styles = css`
  :host {
    inline-size: 12rem;
  }
  :host([size='lg']) {
    inline-size: 15rem;
  }
  [part~='field'] {
    padding: 0;
    overflow: hidden;
  }
  [part~='control'] {
    position: relative;
  }
  [part~='input'] {
    inline-size: 100%;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .step {
    flex: none;
    align-self: stretch;
    display: grid;
    place-items: center;
    inline-size: calc(var(--_h) - 4px);
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
    user-select: none;
  }
  [part~='decrement'] {
    border-inline-end: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  [part~='increment'] {
    border-inline-start: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  .step svg {
    transition: scale var(--bb-dur) var(--bb-ease);
  }
  .step:disabled {
    cursor: not-allowed;
  }
  .step:disabled svg {
    opacity: 0.35;
  }
  @media (hover: hover) {
    .step:hover:not(:disabled) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  .step:active:not(:disabled) {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  .step:active:not(:disabled) svg {
    scale: 0.75;
    transition-duration: var(--bb-dur-press);
  }

  /* The digits lie exactly over the text of the input, which hides while they roll. */
  .rolling [part~='input'] {
    color: transparent;
  }
  .digits {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    direction: ltr;
    white-space: pre;
    font-variant-numeric: tabular-nums;
    pointer-events: none;
  }
  .digit {
    display: inline-grid;
  }
  .digit > span {
    grid-area: 1 / 1;
    animation: roll-in var(--bb-dur) var(--bb-ease);
  }
  .digit > .old {
    opacity: 0;
    animation: roll-out calc(var(--bb-dur) * 0.5) var(--bb-ease-calm);
  }
  @keyframes roll-in {
    from {
      translate: 0 calc(var(--_from) * 100%);
      opacity: 0;
    }
  }
  @keyframes roll-out {
    from {
      opacity: 1;
    }
    to {
      translate: 0 calc(var(--_from) * -100%);
      opacity: 0;
    }
  }
  .up {
    --_from: 1;
  }
  .down {
    --_from: -1;
  }
`;
