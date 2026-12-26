import { css } from 'lit';

export const styles = css`
  :host {
    --_size: var(--bb-checkbox-size, 26px);
    display: inline-flex;
    align-items: flex-start;
    gap: var(--bb-space-3);
    vertical-align: middle;
    font: var(--bb-text-body);
    color: var(--bb-ink);
    cursor: pointer;
  }
  :host(:focus-visible) {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
    border-radius: var(--bb-radius-sm);
  }

  /* The brand-book box is 26px (between --bb-space-* steps); override with --bb-checkbox-size. */
  [part~='box'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: var(--_size);
    block-size: var(--_size);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-bg);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    transition:
      background-color 120ms var(--bb-ease-exit),
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  :host([checked]) [part~='box'],
  :host([indeterminate]) [part~='box'] {
    background: var(--bb-accent);
  }
  [part~='mark'] {
    inline-size: 70%;
    block-size: 70%;
    overflow: visible;
  }
  /* The old mark is gone before the new one starts, so check and minus never cross. */
  .check,
  .minus {
    --_swap: calc(var(--bb-dur) * 0.15);
    opacity: 0;
    transition:
      opacity var(--_swap) var(--bb-ease-exit),
      stroke-dashoffset 0s linear var(--_swap),
      scale 0s linear var(--_swap);
  }
  .check {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }
  :host([checked]:not([indeterminate])) .check {
    opacity: 1;
    stroke-dashoffset: 0;
    transition:
      opacity 0s linear var(--_swap),
      stroke-dashoffset calc(var(--bb-dur) * 0.6) var(--bb-ease-calm) var(--_swap);
  }
  /* The minus scales in from its center along X. */
  .minus {
    transform-box: fill-box;
    transform-origin: center;
    scale: 0 1;
  }
  :host([indeterminate]) .minus {
    opacity: 1;
    scale: 1 1;
    transition:
      opacity 0s linear var(--_swap),
      scale calc(var(--bb-dur) * 0.6) var(--bb-ease) var(--_swap);
  }

  .text {
    display: grid;
    min-inline-size: 0;
  }
  [part~='label'] {
    line-height: var(--_size);
  }
  [part~='description'] {
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  ::slotted([slot='description']) {
    display: block;
    /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
    margin-block-start: var(--bb-space-1) !important;
  }

  @media (hover: hover) {
    :host(:hover:not(:active, [disabled])) [part~='box'] {
      box-shadow: var(--bb-shadow-hover);
    }
  }
  :host(:active:not([disabled])) [part~='box'] {
    translate: 2px 2px;
    box-shadow: 0 0 0 var(--bb-line);
    transition-duration: 120ms, var(--bb-dur-press), var(--bb-dur-press);
  }
  :host([disabled]) {
    cursor: not-allowed;
    opacity: 0.45;
  }
  :host([disabled]) [part~='box'] {
    translate: none;
    transition: none;
  }
  @media (forced-colors: active) {
    [part~='box'] {
      border-color: CanvasText;
    }
    :host([checked]) [part~='box'],
    :host([indeterminate]) [part~='box'] {
      background: Highlight;
      color: HighlightText;
    }
  }
`;
