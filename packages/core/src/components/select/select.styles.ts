import { css } from 'lit';

export const styles = css`
  :host {
    /* The trigger height sits between --bb-space-* steps; override with --bb-select-block-size. */
    --_h: var(--bb-select-block-size, 48px);
    --_gap: 6px;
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
    anchor-name: --bb-select-trigger;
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

  /* The list: closed state is the exit (opacity and a 4px step back). */
  [part~='listbox'] {
    position: fixed;
    inset: auto;
    margin: var(--_gap) 0;
    overflow: auto;
    overscroll-behavior: contain;
    box-sizing: border-box;
    max-block-size: min(20rem, 50vh);
    padding: var(--bb-space-1);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-rest);
    --_dy: -4px;
    opacity: 0;
    translate: 0 var(--_dy);
    clip-path: inset(-24px);
    transition:
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      translate calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  :host([data-side='top']) [part~='listbox'] {
    --_dy: 4px;
  }
  :host(:not([data-anchor='js'])) [part~='listbox'] {
    position-anchor: --bb-select-trigger;
    position-area: bottom span-right;
    min-inline-size: anchor-size(width);
  }
  :host([placement='bottom-end']:not([data-anchor='js'])) [part~='listbox'] {
    position-area: bottom span-left;
  }
  :host([placement='top-start']:not([data-anchor='js'])) [part~='listbox'] {
    position-area: top span-right;
  }
  :host([placement='top-end']:not([data-anchor='js'])) [part~='listbox'] {
    position-area: top span-left;
  }
  :host([data-anchor='js']) [part~='listbox'] {
    margin: 0;
    visibility: hidden;
  }
  :host([data-anchor='js'][data-positioned]) [part~='listbox'] {
    visibility: visible;
  }

  /* Open: unfolds from the trigger edge (clip-path inset plus a scale-y of .95 to 1). */
  [part~='listbox']:popover-open {
    opacity: 1;
    translate: 0 0;
    transform-origin: 50% 0;
    transition:
      opacity calc(var(--bb-dur) * 0.8) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.8) var(--bb-ease),
      scale calc(var(--bb-dur) * 0.8) var(--bb-ease),
      /* WebKit never finishes a clip-path transition of a few hundredths of a millisecond, which is
         what forced reduced motion sets: the list would stay clipped away. Below 0.12ms there is none. */
      clip-path calc(var(--bb-dur) * 0.8 - 120ms / 1000) var(--bb-ease),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  :host([data-side='top']) [part~='listbox']:popover-open {
    transform-origin: 50% 100%;
  }
  @media (prefers-reduced-motion: no-preference) {
    @starting-style {
      [part~='listbox']:popover-open {
        opacity: 0;
        scale: 1 0.95;
        clip-path: inset(-24px -24px 100% -24px);
      }
      :host([data-side='top']) [part~='listbox']:popover-open {
        clip-path: inset(100% -24px -24px -24px);
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    @starting-style {
      [part~='listbox']:popover-open {
        opacity: 0;
      }
    }
  }
  /* Options stagger in (the index is set by the select, capped at 8). */
  ::slotted(bb-option) {
    transition:
      opacity calc(var(--bb-dur) * 0.6) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.6) var(--bb-ease);
    transition-delay: calc(min(var(--bb-i, 0), 8) * var(--bb-stagger));
  }
  @media (prefers-reduced-motion: no-preference) {
    @starting-style {
      [part~='listbox']:popover-open ::slotted(bb-option) {
        opacity: 0;
        translate: 0 -4px;
      }
    }
  }

  @media (forced-colors: active) {
    [part~='trigger'],
    [part~='listbox'] {
      border-color: CanvasText;
    }
    [part~='listbox'] {
      background: Canvas;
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
