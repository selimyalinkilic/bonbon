import { css } from 'lit';

/** On top of the bb-input styles. The native input lies over the boxes and is not seen. */
export const styles = css`
  :host {
    inline-size: auto;
  }
  [part~='control'] {
    position: relative;
    display: inline-flex;
    gap: var(--bb-space-2);
    justify-self: start;
    max-inline-size: 100%;
    border-radius: var(--bb-radius-md);
  }
  /* Around all boxes: it is one field. */
  [part~='control']:has([part~='input']:focus-visible) {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 4px;
  }
  [part~='input'] {
    position: absolute;
    inset: 0;
    z-index: 1;
    block-size: 100%;
    opacity: 0;
    cursor: text;
  }
  .box {
    flex: 0 1 calc(var(--_h) * 0.92);
    display: grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: calc(var(--_h) * 0.92);
    min-inline-size: 0;
    block-size: var(--_h);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
    font-size: 1.4em;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      background-color calc(var(--bb-dur) * 0.5) var(--bb-ease-exit);
  }
  .box[data-filled] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  .box[data-filled] > * {
    animation: pop var(--bb-dur) var(--bb-ease);
  }
  .dot {
    inline-size: 0.5em;
    aspect-ratio: 1;
    border-radius: 50%;
    background: currentColor;
  }
  :host([data-focused]) .box[data-active] {
    translate: 0 -3px;
    box-shadow: var(--bb-shadow-hover);
  }
  .caret {
    inline-size: 2px;
    block-size: 1.1em;
    background: currentColor;
    opacity: 0;
  }
  :host([data-focused]) .caret {
    opacity: 1;
  }
  :host([data-state='invalid']) .box {
    border-color: var(--bb-pink);
  }
  :host([data-state='invalid']) [part~='control'] {
    animation: shake calc(var(--bb-dur) * 2) var(--bb-ease-calm);
  }
  @media (forced-colors: active) {
    .box {
      border-color: CanvasText;
    }
    [part~='control']:has([part~='input']:focus-visible) {
      outline-color: Highlight;
    }
    :host([data-state='invalid']) .box {
      border-color: Mark;
    }
  }
`;
