import { css } from 'lit';

/**
 * Comments in the template ship to the browser, so the longer ones are here.
 * - Heights and the icon-button box sit between --bb-space-* steps; override with
 *   --bb-input-block-size. Icon buttons are 28px, above the 24px WCAG 2.2 minimum.
 * - 16px on touch: iOS zooms the page into a focused field with smaller text.
 * - The input is 100% wide: its own default width pushes a narrow field out of its box.
 */
export const styles = css`
  :host {
    --_h: var(--bb-input-block-size, 48px);
    --_btn: 28px;
    display: inline-block;
    inline-size: 20rem;
    max-inline-size: 100%;
    vertical-align: top;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([size='sm']) {
    --_h: var(--bb-input-block-size, 40px);
  }
  :host([size='lg']) {
    --_h: var(--bb-input-block-size, 56px);
  }
  :host([disabled]) {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .root {
    display: grid;
  }
  [part~='label'] {
    font: var(--bb-text-label);
    letter-spacing: var(--bb-tracking-label);
  }
  :host([label]) [part~='label'],
  :host([description]) [part~='description'] {
    display: block;
    padding-block-end: var(--bb-space-1);
  }
  [part~='description'] {
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  ::slotted([slot='label']),
  ::slotted([slot='description']) {
    display: block;
  }

  [part~='field'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-block-size: var(--_h);
    padding-inline: var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease),
      border-color calc(var(--bb-dur) * 0.5) var(--bb-ease-exit),
      background-color calc(var(--bb-dur) * 0.5) var(--bb-ease-exit);
  }
  /* Focus: the field lifts 1px and the border takes the accent tint. */
  :host([data-focused]) [part~='field'] {
    translate: 0 -1px;
    border-color: var(--bb-accent);
    box-shadow: var(--bb-shadow-hover);
  }
  :host([data-state='invalid']) [part~='field'] {
    border-color: var(--bb-pink);
    animation: shake calc(var(--bb-dur) * 2) var(--bb-ease-calm);
  }
  @keyframes shake {
    0%,
    100% {
      translate: 0 0;
    }
    17%,
    50%,
    83% {
      translate: calc(var(--bb-distance) * -0.5) 0;
    }
    33%,
    67% {
      translate: calc(var(--bb-distance) * 0.5) 0;
    }
  }

  [part~='control'] {
    flex: 1;
    min-inline-size: 0;
    display: flex;
  }
  [part~='input'] {
    inline-size: 100%;
    min-inline-size: 0;
    block-size: calc(var(--_h) - 2 * var(--bb-line-width, 2px));
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: transparent;
    color: inherit;
    font: inherit;
  }
  @media (pointer: coarse) {
    [part~='input'] {
      font-size: max(16px, 1em);
    }
  }
  [part~='input']::placeholder {
    color: var(--bb-ink-2);
    opacity: 1;
  }
  /* The ring goes around the whole field: around the inner input it would cut through the box.
     It touches the border, so it does not run into the label or the description. */
  [part~='input']:focus-visible {
    outline: none;
  }
  [part~='field']:has([part~='input']:focus-visible) {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 0;
  }
  [part~='input']:disabled {
    cursor: not-allowed;
  }
  [part~='start'],
  [part~='end'] {
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-1);
    color: var(--bb-ink-2);
  }

  [part~='clear'],
  [part~='reveal'] {
    flex: none;
    display: inline-grid;
    place-items: center;
    inline-size: var(--_btn);
    block-size: var(--_btn);
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: transparent;
    color: var(--bb-ink);
    cursor: pointer;
  }
  [part~='clear']:focus-visible,
  [part~='reveal']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }
  [part~='clear'] {
    animation: pop var(--bb-dur) var(--bb-ease);
  }
  @keyframes pop {
    from {
      scale: 0.6;
      opacity: 0;
    }
    to {
      scale: 1;
      opacity: 1;
    }
  }
  @media (hover: hover) {
    [part~='clear']:hover,
    [part~='reveal']:hover {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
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

  /* The error text slides down from block-size 0 (grid row 0fr to 1fr). */
  .error-wrap {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--bb-dur) var(--bb-ease);
  }
  :host([data-state='invalid']) .error-wrap {
    grid-template-rows: 1fr;
  }
  [part~='error'] {
    display: flex;
    align-items: flex-start;
    gap: var(--bb-space-1);
    min-block-size: 0;
    overflow: hidden;
    font-size: 0.875em;
    font-weight: 600;
  }
  [part~='error'] svg {
    flex: none;
    margin-block-start: 0.15em;
    inline-size: 1em;
    block-size: 1em;
  }

  @media (forced-colors: active) {
    [part~='field'] {
      border-color: CanvasText;
    }
    [part~='field']:has([part~='input']:focus-visible) {
      outline-color: Highlight;
    }
    :host([data-state='invalid']) [part~='field'] {
      border-color: Mark;
    }
  }
`;
