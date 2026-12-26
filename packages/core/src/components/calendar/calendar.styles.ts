import { css } from 'lit';

export const styles = css`
  :host {
    /* A day is a comfortable finger wide; override with --bb-calendar-cell. */
    --_cell: var(--bb-calendar-cell, 42px);
    display: inline-block;
    max-inline-size: 100%;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='base'] {
    box-sizing: border-box;
    inline-size: calc(var(--_cell) * 7 + var(--bb-space-4) * 2 + var(--bb-line-width, 2px) * 2);
    max-inline-size: 100%;
    padding: var(--bb-space-4);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-lg);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
  }
  :host([plain]) [part~='base'] {
    border-color: transparent;
    background: none;
    box-shadow: none;
  }
  [part~='header'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-1);
    margin-block-end: var(--bb-space-2);
  }
  button {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: var(--bb-line-width, 2px) solid transparent;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }
  button:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 1px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    --bb-shadow-small: none;
  }
  button[aria-disabled='true'] {
    cursor: not-allowed;
  }
  [part~='title'] {
    flex: 1;
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-1);
    min-block-size: 40px;
    padding-inline: var(--bb-space-2);
    border-radius: var(--bb-radius-md);
    font: var(--bb-text-title);
    font-size: 18px;
    white-space: nowrap;
    text-align: start;
  }
  [part~='title'] svg {
    inline-size: 16px;
    block-size: 16px;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  [part~='title'][aria-expanded='true'] svg {
    rotate: 180deg;
  }
  .step {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 40px;
    block-size: 40px;
    border-radius: 50%;
  }
  .step[aria-disabled='true'] {
    opacity: 0.4;
  }
  svg {
    inline-size: 18px;
    block-size: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .step svg:dir(rtl) {
    scale: -1 1;
  }
  @media (hover: hover) {
    .step:hover:not([aria-disabled='true']),
    [part~='title']:hover {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    }
  }
  .view {
    overflow: hidden;
    /* Room for the focus ring and the shadow of the chosen day. */
    margin: -4px;
    padding: 4px;
  }
  [part~='grid'] {
    display: grid;
    row-gap: 2px;
  }
  .grid-next {
    animation: from-next var(--bb-dur) var(--bb-ease-calm);
  }
  .grid-previous {
    animation: from-previous var(--bb-dur) var(--bb-ease-calm);
  }
  .grid-pop {
    animation: grow var(--bb-dur) var(--bb-ease-calm);
  }
  @keyframes from-next {
    from {
      opacity: 0;
      translate: calc(var(--bb-distance) * 2) 0;
    }
  }
  @keyframes from-previous {
    from {
      opacity: 0;
      translate: calc(var(--bb-distance) * -2) 0;
    }
  }
  @keyframes grow {
    from {
      opacity: 0;
      scale: 0.96;
    }
  }
  [role='row'] {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }
  .head {
    display: grid;
    place-items: center;
    block-size: 28px;
    color: var(--bb-ink-2);
    font: var(--bb-text-label);
    font-size: 12px;
  }
  .cell {
    position: relative;
    display: grid;
    place-items: center;
  }
  [part~='day'] {
    position: relative;
    display: grid;
    place-items: center;
    inline-size: min(100%, var(--_cell) - 2px);
    aspect-ratio: 1;
    border-radius: 50%;
    font-variant-numeric: tabular-nums;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-exit),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  .outside {
    color: var(--bb-ink-2);
  }
  @media (hover: hover) {
    [part~='day']:hover:not([aria-disabled='true']) {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    }
  }
  /* Today: a dot under the number. */
  [aria-current='date']::after {
    content: '';
    position: absolute;
    inset-block-end: 12%;
    inline-size: 5px;
    block-size: 5px;
    border-radius: 50%;
    background: currentColor;
  }
  /* The days between: one band behind them, round where a week begins and ends. */
  .between::before {
    content: '';
    position: absolute;
    inset-block: 3px;
    inset-inline: 0;
    background: color-mix(in srgb, var(--bb-accent) 40%, var(--bb-surface));
  }
  .between.first::before {
    inset-inline-start: 50%;
  }
  .between.last::before {
    inset-inline-end: 50%;
  }
  .cell:first-child::before {
    border-start-start-radius: var(--bb-radius-pill);
    border-end-start-radius: var(--bb-radius-pill);
  }
  .cell:last-child::before {
    border-start-end-radius: var(--bb-radius-pill);
    border-end-end-radius: var(--bb-radius-pill);
  }
  [part~='day'].chosen,
  .pick[aria-pressed='true'] {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    font-weight: 700;
    box-shadow: var(--bb-shadow-small);
    translate: 0 -1px;
  }
  @media (hover: hover) {
    [part~='day'].chosen:hover:not([aria-disabled='true']) {
      background: var(--bb-accent);
    }
  }
  [part~='day'][aria-disabled='true'] {
    color: var(--bb-ink-2);
    text-decoration: line-through;
    opacity: 0.55;
  }
  .picks {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--bb-space-2);
    align-content: start;
  }
  .pick {
    min-block-size: 48px;
    border-radius: var(--bb-radius-md);
  }
  .pick[aria-disabled='true'] {
    opacity: 0.4;
  }
  @media (hover: hover) {
    .pick:hover:not([aria-pressed='true'], [aria-disabled='true']) {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    }
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    [part~='day'].chosen,
    .pick[aria-pressed='true'] {
      border-width: 4px;
      border-color: Highlight;
    }
    .between::before {
      border-block: 2px solid Highlight;
    }
  }
`;
