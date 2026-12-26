import { css } from 'lit';

export const styles = css`
  :host {
    display: contents;
    --_w: var(--bb-dialog-width, 32rem);
  }
  :host([size='sm']) {
    --_w: var(--bb-dialog-width, 24rem);
  }
  :host([size='lg']) {
    --_w: var(--bb-dialog-width, 48rem);
  }
  :host([size='full']) {
    --_w: var(--bb-dialog-width, 100%);
  }
  :host([hidden]) {
    display: none;
  }

  /* The dialog box is the full viewport; the dimming lives in our backdrop part so it can fade. */
  dialog {
    inline-size: 100vw;
    inline-size: 100dvw;
    block-size: 100dvh;
    max-inline-size: none;
    max-block-size: none;
    margin: 0;
    padding: var(--bb-space-4);
    border: 0;
    background: transparent;
    color: var(--bb-ink);
    overflow: hidden;
    inset: 0;
    /* Not under [open]: the exit keeps the dialog displayed (display is a discrete transition), and
       without the centring the panel would stretch to the whole grid cell as [open] goes. */
    place-items: center;
    /* One cell of the size of the box: a row that grew with long content would push the panel off
       the screen instead of letting the body scroll. */
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  }
  dialog[open] {
    display: grid;
  }
  dialog::backdrop {
    background: transparent;
  }
  /* The dialog box stays visible through the exit (display and overlay are discrete), so the
     panel and backdrop can finish their own transitions; they carry the motion. */
  dialog {
    opacity: 1;
    transition:
      opacity var(--bb-dur-exit) linear,
      overlay var(--bb-dur-exit) allow-discrete,
      display var(--bb-dur-exit) allow-discrete;
  }
  dialog:not([open]) {
    opacity: 0;
  }
  @starting-style {
    dialog[open] {
      opacity: 1;
    }
  }

  [part~='backdrop'] {
    position: fixed;
    inset: 0;
    background: color-mix(in srgb, var(--bb-ink) 45%, transparent);
    opacity: 1;
    transition: opacity calc(var(--bb-dur) * 0.6) var(--bb-ease-calm);
  }
  dialog:not([open]) [part~='backdrop'] {
    opacity: 0;
  }
  @starting-style {
    dialog[open] [part~='backdrop'] {
      opacity: 0;
    }
  }

  [part~='panel'] {
    position: relative;
    display: flex;
    flex-direction: column;
    inline-size: min(var(--_w), 100%);
    max-block-size: 100%;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: calc(var(--bb-radius-lg) * var(--bb-radius-scale));
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
    translate: 0 0;
    scale: 1;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      scale var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  :host([size='full']) [part~='panel'] {
    block-size: 100%;
  }
  dialog:not([open]) [part~='panel'] {
    translate: 0 var(--bb-distance);
    scale: 0.96;
    box-shadow: 0 0 0 var(--bb-line);
    transition-duration: calc(var(--bb-dur) * 0.6);
    transition-timing-function: var(--bb-ease-calm);
  }
  @starting-style {
    dialog[open] [part~='panel'] {
      translate: 0 var(--bb-distance);
      scale: 0.96;
      box-shadow: 0 0 0 var(--bb-line);
    }
  }

  [part~='header'] {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--bb-space-3);
    padding: var(--bb-space-4) var(--bb-space-4) var(--bb-space-2);
  }
  .heading {
    flex: 1;
    min-inline-size: 0;
    font: var(--bb-text-title);
  }
  ::slotted([slot='heading']) {
    margin: 0;
    font: inherit;
  }
  [part~='body'] {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--bb-space-2) var(--bb-space-4);
    font: var(--bb-text-body);
  }
  [part~='footer'] {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--bb-space-3);
    padding: var(--bb-space-3) var(--bb-space-4) var(--bb-space-4);
  }
  [part~='close'] {
    flex: none;
    display: inline-grid;
    place-items: center;
    inline-size: var(--bb-hit, 2.75rem);
    block-size: var(--bb-hit, 2.75rem);
    margin: calc(var(--bb-space-2) * -1);
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: transparent;
    color: var(--bb-ink);
    cursor: pointer;
  }
  [part~='close']:hover {
    background: color-mix(in srgb, var(--bb-ink) 10%, transparent);
  }
  [part~='close'] svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  [part~='close']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }

  /* Footer controls stagger in, 1 step each (--bb-stagger), up to four. */
  @keyframes bb-dialog-item {
    from {
      opacity: 0;
      translate: 0 var(--bb-space-2);
    }
  }
  dialog[open] ::slotted([slot='footer']) {
    animation: bb-dialog-item var(--bb-dur) var(--bb-ease) both;
    animation-delay: calc(var(--bb-stagger) * 2);
  }
  dialog[open] ::slotted([slot='footer']:nth-child(2)) {
    animation-delay: calc(var(--bb-stagger) * 3);
  }
  dialog[open] ::slotted([slot='footer']:nth-child(n + 3)) {
    animation-delay: calc(var(--bb-stagger) * 4);
  }

  @media (forced-colors: active) {
    [part~='panel'] {
      border-color: CanvasText;
    }
    [part~='backdrop'] {
      background: transparent;
    }
  }
`;
