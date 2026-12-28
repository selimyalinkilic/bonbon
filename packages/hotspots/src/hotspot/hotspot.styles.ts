import { css } from 'lit';

export const styles = css`
  /* The host lies over the whole picture, so that percentages count from it. */
  :host {
    /* The place to press is larger than the dot, which adds to this gap. */
    --_gap: 2px;
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  :host(:focus-within) {
    z-index: 1;
  }
  [part~='anchor'] {
    /* All of the button stays on the picture: beyond it, it would make a phone scroll sideways. */
    position: absolute;
    left: clamp(var(--bb-hit, 2.75rem) / 2, var(--_left, 50%), 100% - var(--bb-hit, 2.75rem) / 2);
    top: clamp(var(--bb-hit, 2.75rem) / 2, var(--_top, 50%), 100% - var(--bb-hit, 2.75rem) / 2);
    display: block;
    translate: -50% -50%;
    pointer-events: auto;
    anchor-name: --bb-hotspot-point;
  }
  [part~='point'] {
    display: grid;
    place-items: center;
    min-inline-size: var(--bb-hit, 2.75rem);
    min-block-size: var(--bb-hit, 2.75rem);
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: var(--bb-on-accent);
    font: var(--bb-text-label);
    line-height: 1;
    cursor: var(--_point-cursor, pointer);
  }
  [part~='point']:focus-visible {
    outline: none;
  }
  [part~='dot'] {
    display: grid;
    place-items: center;
    inline-size: var(--bb-hotspot-size, 2rem);
    block-size: var(--bb-hotspot-size, 2rem);
    border: var(--bb-line-width, 2px) solid var(--bb-on-pastel);
    border-radius: 50%;
    background: var(--bb-accent);
    /* Sets the point off on every picture, light or dark. */
    box-shadow: 0 0 0 4px color-mix(in srgb, white 65%, transparent);
    transition:
      scale calc(var(--bb-dur) * 0.6) var(--bb-ease),
      box-shadow calc(var(--bb-dur) * 0.6) var(--bb-ease);
  }
  @media (hover: hover) {
    [part~='point']:hover [part~='dot'] {
      scale: 1.12;
      box-shadow: 0 0 0 7px color-mix(in srgb, white 65%, transparent);
    }
  }
  [part~='point']:active [part~='dot'] {
    scale: 0.94;
  }
  [part~='point']:focus-visible [part~='dot'] {
    outline: 3px solid var(--bb-on-pastel);
    outline-offset: 3px;
    box-shadow: 0 0 0 9px white;
  }
  .name {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  svg {
    display: block;
    inline-size: 1rem;
    block-size: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    transition: rotate calc(var(--bb-dur) * 0.8) var(--bb-ease);
  }
  :host([open]) svg {
    rotate: 45deg;
  }

  /* Closed state is the exit: a fade in place. */
  [part~='popover'] {
    --_x: 0px;
    --_y: calc(var(--bb-distance) * -1);
    position: fixed;
    inset: auto;
    position-anchor: --bb-hotspot-point;
    position-area: bottom;
    box-sizing: border-box;
    inline-size: max-content;
    max-inline-size: min(var(--bb-hotspot-max-inline-size, 16rem), calc(100vw - var(--bb-space-4)));
    max-block-size: 70vh;
    margin: var(--_gap);
    padding: var(--bb-hotspot-padding, var(--bb-space-4));
    overflow: auto;
    overscroll-behavior: contain;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-rest);
    font: var(--bb-text-body);
    text-align: start;
    pointer-events: auto;
    opacity: 0;
    /* Keeps it on a narrow screen; apart from translate, so it is there from the first frame. */
    transform: translateX(var(--_shift, 0px));
    transform-origin: 50% 0;
    transition:
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  :host([data-side='top']) [part~='popover'] {
    --_y: var(--bb-distance);
    transform-origin: 50% 100%;
  }
  :host([data-side='left']) [part~='popover'] {
    --_x: var(--bb-distance);
    --_y: 0px;
    transform-origin: 100% 50%;
  }
  :host([data-side='right']) [part~='popover'] {
    --_x: calc(var(--bb-distance) * -1);
    --_y: 0px;
    transform-origin: 0 50%;
  }
  [part~='popover']:focus {
    outline: none;
  }
  [part~='popover']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }
  /* span-right and span-left are physical, so right-to-left text swaps them. */
  [part~='popover'] {
    --_start: span-right;
    --_end: span-left;
  }
  [part~='popover']:dir(rtl) {
    --_start: span-left;
    --_end: span-right;
  }
  :host([placement='bottom-start']) [part~='popover'] {
    position-area: bottom var(--_start);
  }
  :host([placement='bottom-end']) [part~='popover'] {
    position-area: bottom var(--_end);
  }
  :host([placement='top-start']) [part~='popover'] {
    position-area: top var(--_start);
  }
  :host([placement='top']) [part~='popover'] {
    position-area: top;
  }
  :host([placement='top-end']) [part~='popover'] {
    position-area: top var(--_end);
  }
  :host([placement='left']) [part~='popover'] {
    position-area: left;
  }
  :host([placement='right']) [part~='popover'] {
    position-area: right;
  }
  /* Aligned with an edge of the point there is no gap on that axis. */
  :host(:is([placement$='-start'], [placement$='-end'])) [part~='popover'] {
    margin-inline: 0;
  }
  :host([data-anchor='js']) [part~='popover'] {
    margin: 0;
    visibility: hidden;
  }
  :host([data-anchor='js'][data-positioned]) [part~='popover'] {
    visibility: visible;
  }

  /* Open: pops from the side of the point. */
  [part~='popover']:popover-open {
    opacity: 1;
    translate: 0 0;
    scale: 1;
    transition:
      opacity calc(var(--bb-dur) * 0.5) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.8) var(--bb-ease),
      scale calc(var(--bb-dur) * 0.8) var(--bb-ease),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  @starting-style {
    [part~='popover']:popover-open {
      opacity: 0;
      translate: var(--_x) var(--_y);
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    @starting-style {
      [part~='popover']:popover-open {
        scale: 0.92;
      }
    }
  }
  [part~='popover'] ::slotted(:first-child) {
    margin-block-start: 0;
  }
  [part~='popover'] ::slotted(:last-child) {
    margin-block-end: 0;
  }

  @media (forced-colors: active) {
    [part~='dot'] {
      border-color: ButtonText;
      background: ButtonFace;
      color: ButtonText;
    }
    [part~='point']:focus-visible [part~='dot'] {
      outline-color: Highlight;
    }
    [part~='popover'] {
      border-color: CanvasText;
      background: Canvas;
    }
  }
`;
