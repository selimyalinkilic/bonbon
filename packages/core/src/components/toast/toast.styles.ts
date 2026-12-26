import { css } from 'lit';

export const styles = css`
  /* ---- region ---- */
  :host(bb-toast-region) {
    --_enter-x: 110%;
    display: contents;
    --_edge: 1;
  }
  :host(bb-toast-region[placement$='start']) {
    --_enter-x: -110%;
    --_edge: -1;
  }
  [part~='region'] {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: var(--bb-space-4);
    border: 0;
    background: transparent;
    color: inherit;
    overflow: visible;
    display: flex;
    flex-direction: column;
    gap: var(--bb-space-3);
    inline-size: min(var(--bb-toast-width, 24rem), 100vw);
    pointer-events: none;
    inset-block-end: 0;
    inset-inline-end: 0;
  }
  :host([placement^='top']) [part~='region'] {
    inset-block: 0 auto;
    flex-direction: column-reverse;
    --_stack: 1;
  }
  :host([placement^='bottom']) [part~='region'] {
    --_stack: -1;
  }
  :host([placement$='start']) [part~='region'] {
    inset-inline: 0 auto;
  }
  :host([placement$='center']) [part~='region'] {
    inset-inline: 0;
    margin-inline: auto;
  }

  /* ---- toast ---- */
  :host(bb-toast) {
    display: block;
    pointer-events: auto;
    touch-action: pan-y;
    --_bg: var(--bb-surface);
    --_fg: var(--bb-ink);
    --_depth: 0;
  }
  /* The margin leaves room for the shadow. */
  :host(bb-toast[data-clip]) {
    overflow-x: clip;
    overflow-clip-margin: var(--bb-depth);
  }
  :host(bb-toast[data-depth='1']) {
    --_depth: 1;
  }
  :host(bb-toast[data-depth='2']) {
    --_depth: 2;
  }
  :host(bb-toast[data-depth='3']) {
    --_depth: 3;
  }
  :host([variant='info']) {
    --_bg: var(--bb-sky);
    --_fg: var(--bb-on-pastel);
  }
  :host([variant='success']) {
    --_bg: var(--bb-mint);
    --_fg: var(--bb-on-pastel);
  }
  :host([variant='warning']) {
    --_bg: var(--bb-butter);
    --_fg: var(--bb-on-pastel);
  }
  :host([variant='error']) {
    --_bg: var(--bb-pink);
    --_fg: var(--bb-on-pastel);
  }
  :host(bb-toast:focus-visible) {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }

  [part~='toast'] {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: var(--bb-space-3);
    overflow: hidden;
    padding: var(--bb-space-3) var(--bb-space-4);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: calc(var(--bb-radius-md) * var(--bb-radius-scale));
    background: var(--_bg);
    color: var(--_fg);
    box-shadow: var(--bb-shadow-rest);
    font: var(--bb-text-body);
    translate: var(--_swipe, 0) calc(var(--_depth) * var(--_stack, -1) * var(--bb-space-2) * -1);
    scale: calc(1 - var(--_depth) * 0.04);
    opacity: 1;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      scale var(--bb-dur) var(--bb-ease),
      opacity var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  /* A swipe sets the exit offset inline on the host (see class.ts). */
  :host([data-closing][style*='--_exit-x']) [part~='toast'] {
    translate: var(--_exit-x) 0;
  }
  :host([data-swiping]) [part~='toast'] {
    transition: none;
  }
  /* Entrance: slides in from the edge and lands, its shadow grows from nothing. */
  @starting-style {
    [part~='toast'] {
      /* The region sets --_enter-x; a toast outside a region does not slide, so it never widens the page. */
      translate: var(--_enter-x, 0px) 0;
      box-shadow: 0 0 0 var(--bb-line);
      opacity: 0;
    }
  }
  /* Exit: swipe out toward the edge (or the swiped side), fade, calm and shorter. */
  :host([data-closing]) [part~='toast'] {
    translate: var(--_enter-x, 0px) 0;
    opacity: 0;
    transition-duration: calc(var(--bb-dur) * 0.6);
    transition-timing-function: var(--bb-ease-calm);
  }

  [part~='icon'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
  }
  [part~='icon'] svg,
  [part~='close'] svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .content {
    flex: 1;
    min-inline-size: 0;
  }
  [part~='heading'] {
    font: var(--bb-text-label);
  }
  [part~='heading'][hidden] {
    display: none;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part~='body'] {
    overflow-wrap: anywhere;
  }
  [part~='action'] {
    flex: none;
    align-self: center;
  }
  ::slotted([slot='action']) {
    font: var(--bb-text-label);
    color: inherit;
    cursor: pointer;
  }
  [part~='close'] {
    flex: none;
    display: inline-grid;
    place-items: center;
    inline-size: var(--bb-hit, 2.75rem);
    block-size: var(--bb-hit, 2.75rem);
    margin: calc(var(--bb-space-3) * -1) calc(var(--bb-space-3) * -1) calc(var(--bb-space-3) * -1) 0;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  [part~='close']:hover {
    background: color-mix(in srgb, currentColor 14%, transparent);
  }
  [part~='close']:focus-visible,
  ::slotted([slot='action']:focus-visible) {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }

  /* Timer bar: shrinks linearly over the duration, frozen while hovered or focused. */
  [part~='timer'] {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 4px;
    background: currentColor;
    opacity: 0.35;
    transform-origin: left center;
    animation: bb-toast-timer var(--_toast-duration, 0s) linear forwards;
  }
  :host(:dir(rtl)) [part~='timer'] {
    transform-origin: right center;
  }
  :host([data-paused]) [part~='timer'] {
    animation-play-state: paused;
  }
  :host([data-closing]) [part~='timer'] {
    animation-play-state: paused;
  }
  :host(bb-toast:not([data-state='open'])) [part~='timer'],
  :host([duration='0']) [part~='timer'],
  :host([data-reduced]) [part~='timer'] {
    animation: none;
  }
  @keyframes bb-toast-timer {
    to {
      transform: scaleX(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part~='timer'] {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    [part~='toast'] {
      border-color: CanvasText;
    }
  }
`;
