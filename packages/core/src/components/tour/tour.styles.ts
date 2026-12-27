import { css } from 'lit';

export const styles = css`
  :host {
    display: contents;
  }
  :host([hidden]) {
    display: none;
  }

  /* The dialog box is the whole screen, so the spot and the card share its coordinates. */
  dialog {
    position: fixed;
    inset: 0;
    inline-size: 100vw;
    inline-size: 100dvw;
    block-size: 100dvh;
    max-inline-size: none;
    max-block-size: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden;
    background: transparent;
    color: var(--bb-ink);
    opacity: 0;
    transition:
      opacity var(--bb-dur-exit) var(--bb-ease-calm),
      overlay var(--bb-dur-exit) allow-discrete,
      display var(--bb-dur-exit) allow-discrete;
  }
  dialog[open] {
    opacity: 1;
  }
  @starting-style {
    dialog[open] {
      opacity: 0;
    }
  }
  dialog::backdrop {
    background: transparent;
  }

  /* Everything around the marked part is dimmed by the shadow of the spot. */
  [part~='spot'] {
    position: absolute;
    /* Physical on purpose: the script measures from the left edge of the screen. */
    inset: 0 auto auto 0;
    border-radius: var(--bb-tour-spot-radius, var(--bb-radius-md));
    box-shadow: 0 0 0 200vmax color-mix(in srgb, var(--bb-tour-dim, black) 55%, transparent);
    outline: 3px solid var(--bb-accent);
  }
  [part~='spot'][data-empty] {
    outline: none;
  }

  [part~='card'] {
    position: absolute;
    inset: 0 auto auto 0;
    display: grid;
    gap: var(--bb-space-4);
    inline-size: min(var(--bb-tour-width, 22rem), calc(100% - var(--bb-space-4)));
    max-block-size: calc(100% - var(--bb-space-4));
    padding: var(--bb-space-4);
    overflow: auto;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: calc(var(--bb-radius-lg) * var(--bb-radius-scale));
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
    font: var(--bb-text-body);
    text-align: start;
    scale: 1;
    transition: scale var(--bb-dur) var(--bb-ease);
  }
  dialog:not([open]) [part~='card'] {
    scale: 0.96;
  }
  @starting-style {
    dialog[open] [part~='card'] {
      scale: 0.92;
    }
  }

  /* Only from step to step: while the page scrolls or resizes both have to stay on their place. */
  :host([data-animating]) dialog[open] [part~='card'] {
    transition:
      scale var(--bb-dur) var(--bb-ease),
      translate var(--bb-dur) var(--bb-ease);
  }
  :host([data-animating]) dialog[open] [part~='spot'] {
    transition:
      translate var(--bb-dur) var(--bb-ease-calm),
      inline-size var(--bb-dur) var(--bb-ease-calm),
      block-size var(--bb-dur) var(--bb-ease-calm);
  }

  [part~='body'] {
    /* Room for the close button beside the heading. */
    padding-inline-end: var(--bb-space-6);
    overflow-wrap: anywhere;
  }
  [part~='footer'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-3);
  }
  [part~='position'] {
    margin-inline-end: auto;
    color: var(--bb-ink-2);
    font: var(--bb-text-label);
    font-variant-numeric: tabular-nums;
  }
  [part~='close'] {
    position: absolute;
    inset-block-start: var(--bb-space-1);
    inset-inline-end: var(--bb-space-1);
    display: inline-grid;
    place-items: center;
    inline-size: var(--bb-hit, 2.75rem);
    block-size: var(--bb-hit, 2.75rem);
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
  [part~='close']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: -3px;
  }
  [part~='close'] svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
  }

  @media (forced-colors: active) {
    [part~='spot'] {
      outline-color: Highlight;
    }
    [part~='card'] {
      border-color: CanvasText;
    }
  }
`;

export const stepStyles = css`
  :host {
    display: none;
    color: var(--bb-ink);
  }
  :host([data-active]:not([hidden])) {
    display: block;
    animation: bb-tour-step var(--bb-dur) var(--bb-ease-calm);
  }
  @keyframes bb-tour-step {
    from {
      opacity: 0;
    }
  }
  [part~='heading'] {
    font: var(--bb-text-title);
    margin-block-end: var(--bb-space-2);
  }
  [part~='heading'] ::slotted(*) {
    /* A reset or a heading style of the page would beat a plain rule for slotted content. */
    margin: 0 !important;
    font: inherit !important;
  }
  [part~='text'] {
    font: var(--bb-text-body);
    color: var(--bb-ink-2);
  }
`;
