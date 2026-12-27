import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='base'] {
    display: flex;
  }
  :host([orientation='vertical']) [part~='base'] {
    flex-direction: column;
  }
`;

export const stepStyles = css`
  :host {
    /* The marker sits between the --bb-space-* steps; override with --bb-step-size. */
    --_size: var(--bb-step-size, 40px);
    --_fill: 0;
    position: relative;
    flex: 1 1 0;
    display: block;
    min-inline-size: 0;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([data-state='complete']) {
    --_fill: 1;
  }
  .row {
    position: relative;
    display: grid;
    justify-items: center;
    gap: var(--bb-space-2);
    inline-size: 100%;
    padding: 0 var(--bb-space-1);
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: center;
  }
  button.row {
    cursor: pointer;
    touch-action: manipulation;
  }
  button.row:focus-visible {
    outline: none;
  }
  button.row:focus-visible [part~='marker'] {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  [part~='marker'] {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: var(--_size);
    block-size: var(--_size);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-surface);
    font: var(--bb-text-label);
    font-variant-numeric: tabular-nums;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      background-color calc(var(--bb-dur) * 0.5) var(--bb-ease-exit),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  :host([data-state='active']) [part~='marker'] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    translate: 0 -2px;
  }
  :host([data-state='complete']) [part~='marker'] {
    background: var(--bb-mint);
    color: var(--bb-on-pastel);
  }
  :host([data-state='invalid']) [part~='marker'] {
    background: var(--bb-pink);
    color: var(--bb-on-pastel);
  }
  @media (hover: hover) {
    button.row:hover [part~='marker'] {
      translate: 0 -2px;
      box-shadow: var(--bb-shadow-small);
    }
  }
  svg {
    inline-size: 55%;
    block-size: 55%;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .check path {
    stroke-dasharray: 1;
    animation: draw var(--bb-dur) var(--bb-ease-calm);
  }
  @keyframes draw {
    from {
      stroke-dashoffset: 1;
    }
  }
  .text {
    display: block;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  .heading {
    display: block;
    font: var(--bb-text-label);
  }
  :host([data-state='inactive']) .heading {
    color: var(--bb-ink-2);
  }
  [part~='description'] {
    display: block;
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  /* The way to the next step: a line that fills up when this one is done. */
  [part~='line'] {
    position: absolute;
    inset-block-start: calc(var(--_size) / 2 - 3px);
    inset-inline-start: calc(50% + var(--_size) / 2 + 4px);
    inline-size: calc(100% - var(--_size) - 8px);
    block-size: 6px;
    box-sizing: border-box;
    overflow: hidden;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
  }
  [part~='line']::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--bb-line);
    scale: var(--_fill) 1;
    transform-origin: 0 50%;
    transition: scale var(--bb-dur) var(--bb-ease-calm);
  }
  [part~='line']:dir(rtl)::before {
    transform-origin: 100% 50%;
  }
  /* The last child also before the script runs, on a page from the server. */
  :host(:is([data-last], :last-child)) [part~='line'] {
    display: none;
  }

  :host([data-vertical]) {
    flex: none;
    padding-block-end: var(--bb-space-6);
  }
  :host([data-vertical][data-last]) {
    padding-block-end: 0;
  }
  :host([data-vertical]) .row {
    grid-template-columns: auto 1fr;
    justify-items: start;
    align-items: center;
    gap: var(--bb-space-3);
    text-align: start;
  }
  :host([data-vertical]) [part~='line'] {
    inset-block-start: calc(var(--_size) + 4px);
    inset-block-end: 4px;
    inset-inline-start: calc(var(--_size) / 2 + var(--bb-space-1) - 3px);
    inline-size: 6px;
    block-size: auto;
  }
  :host([data-vertical]) [part~='line']::before {
    scale: 1 var(--_fill);
    transform-origin: 50% 0;
  }
  /* Side by side the words of many steps do not fit a phone: only the current one keeps its own. */
  @media (width < 480px) {
    :host(:not([data-vertical])) [part~='description'] {
      display: none;
    }
    :host(:not([data-vertical], [data-state='active'])) .text {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    :host(:not([data-vertical])) .heading {
      font-size: 12px;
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
    [part~='marker'],
    [part~='line'] {
      border-color: CanvasText;
    }
    [part~='line']::before {
      background: CanvasText;
    }
    :host([data-state='active']) [part~='marker'] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
`;
