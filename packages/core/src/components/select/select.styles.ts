import { css } from 'lit';

export const styles = css`
  :host {
    /* The trigger height sits between --bb-space-* steps; override with --bb-select-block-size. */
    --_h: var(--bb-select-block-size, 48px);
    display: inline-block;
    inline-size: 16rem;
    max-inline-size: 100%;
    vertical-align: top;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([size='sm']) {
    --_h: var(--bb-select-block-size, 40px);
  }
  :host([size='lg']) {
    --_h: var(--bb-select-block-size, 56px);
  }
  :host([disabled]) {
    cursor: not-allowed;
  }
  /* Dim only the control: a dimmed label would fall below 4.5:1 contrast. */
  :host([disabled]) [part~='trigger'] {
    opacity: 0.45;
  }
  :host([hidden]) {
    display: none;
  }
  .root {
    display: grid;
    /* Not auto: a long value would make the trigger wider than the host. */
    grid-template-columns: minmax(0, 1fr);
  }
  .label {
    font: var(--bb-text-label);
    letter-spacing: var(--bb-tracking-label);
    padding-block-end: var(--bb-space-1);
  }
  .label[hidden] {
    display: none;
  }

  [part~='trigger'] {
    anchor-name: --bb-list-anchor;
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    inline-size: 100%;
    min-block-size: var(--_h);
    padding-inline: var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    color: inherit;
    box-shadow: var(--bb-shadow-small);
    font: inherit;
    text-align: start;
    cursor: pointer;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease),
      border-color calc(var(--bb-dur) * 0.5) var(--bb-ease-exit);
  }
  [part~='trigger']:disabled {
    cursor: not-allowed;
  }
  /* Same ring as bb-input: it touches the border. */
  [part~='trigger']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 0;
  }
  @media (hover: hover) {
    [part~='trigger']:hover:not(:disabled) {
      translate: 0 -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  :host([data-state='open']) [part~='trigger'] {
    border-color: var(--bb-accent);
  }
  :host([data-invalid]) [part~='trigger'] {
    border-color: var(--bb-pink);
  }
  [part~='icon'] {
    display: inline-flex;
    flex: none;
  }
  [part~='value'] {
    flex: 1;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  :host([data-empty]) [part~='value'] {
    color: var(--bb-ink-2);
  }
  /* The text is cut when it is long; the number is not. */
  [part~='count'] {
    flex: none;
    min-inline-size: 1.5rem;
    box-sizing: border-box;
    padding-inline: var(--bb-space-1);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    font: var(--bb-text-label);
    line-height: 1.5rem;
    text-align: center;
  }
  [part~='chevron'] {
    flex: none;
    inline-size: 1.25em;
    block-size: 1.25em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  :host([data-state='open']) [part~='chevron'] {
    rotate: 180deg;
  }

  @media (forced-colors: active) {
    [part~='trigger'] {
      border-color: CanvasText;
    }
  }
`;

export const optionStyles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([hidden]) {
    display: none;
  }
  [part~='option'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-block-size: 2.25rem;
    padding: var(--bb-space-1) var(--bb-space-3);
    border-radius: var(--bb-radius-sm);
    cursor: pointer;
    transition: background-color calc(var(--bb-dur) * 0.3) var(--bb-ease-exit);
  }
  .text {
    flex: 1;
    min-inline-size: 0;
  }
  @media (hover: hover) {
    :host(:hover:not([disabled], [selected])) [part~='option'] {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    }
  }
  :host([data-active]) [part~='option'] {
    background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    outline: 3px solid var(--bb-ink);
    outline-offset: -3px;
  }
  :host([selected]) [part~='option'] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  :host([disabled]) {
    opacity: 0.45;
  }
  :host([disabled]) [part~='option'] {
    cursor: not-allowed;
  }
  [part~='check'] {
    flex: none;
    inline-size: 1.1em;
    block-size: 1.1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    opacity: 0;
    transition:
      stroke-dashoffset calc(var(--bb-dur) * 0.6) var(--bb-ease-calm),
      opacity calc(var(--bb-dur) * 0.2) var(--bb-ease-calm);
  }
  :host([selected]) [part~='check'] {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  @media (forced-colors: active) {
    :host([selected]) [part~='option'] {
      background: Highlight;
      color: HighlightText;
      outline-color: currentColor;
      /* Without this Chromium paints a Canvas plate behind the text, which hides it. */
      forced-color-adjust: none;
    }
  }
`;
