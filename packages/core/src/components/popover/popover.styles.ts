import { css } from 'lit';

export const styles = css`
  :host {
    /* The gap to the trigger sits between --bb-space-* steps, as in bb-menu. */
    --_gap: 6px;
    display: inline-block;
  }
  :host([hidden]) {
    display: none;
  }
  [part~='anchor'] {
    display: inline-block;
    anchor-name: --bb-popover-trigger;
  }

  /* Closed state is the exit: a fade in place. */
  [part~='popover'] {
    --_x: 0px;
    --_y: calc(var(--bb-distance) * -1);
    position: fixed;
    inset: auto;
    box-sizing: border-box;
    inline-size: max-content;
    max-inline-size: min(var(--bb-popover-max-inline-size, 22rem), calc(100vw - var(--bb-space-4)));
    max-block-size: 70vh;
    margin: var(--_gap);
    padding: var(--bb-popover-padding, var(--bb-space-4));
    overflow: auto;
    overscroll-behavior: contain;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-rest);
    font: var(--bb-text-body);
    text-align: start;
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
  :host(:not([data-anchor='js'])) [part~='popover'] {
    --_start: span-right;
    --_end: span-left;
    position-anchor: --bb-popover-trigger;
    position-area: bottom var(--_start);
  }
  :host(:not([data-anchor='js'])) [part~='popover']:dir(rtl) {
    --_start: span-left;
    --_end: span-right;
  }
  :host([placement='bottom']:not([data-anchor='js'])) [part~='popover'] {
    position-area: bottom;
  }
  :host([placement='bottom-end']:not([data-anchor='js'])) [part~='popover'] {
    position-area: bottom var(--_end);
  }
  :host([placement='top-start']:not([data-anchor='js'])) [part~='popover'] {
    position-area: top var(--_start);
  }
  :host([placement='top']:not([data-anchor='js'])) [part~='popover'] {
    position-area: top;
  }
  :host([placement='top-end']:not([data-anchor='js'])) [part~='popover'] {
    position-area: top var(--_end);
  }
  :host([placement='left']:not([data-anchor='js'])) [part~='popover'] {
    position-area: left;
  }
  :host([placement='right']:not([data-anchor='js'])) [part~='popover'] {
    position-area: right;
  }
  /* Aligned with an edge of the trigger there is no gap on that axis. */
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

  /* Open: pops from the side of the trigger. */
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

  /* The trigger comes first, so the content starts with the second child. */
  [part~='popover'] ::slotted(:nth-child(2)) {
    margin-block-start: 0;
  }
  [part~='popover'] ::slotted(:last-child) {
    margin-block-end: 0;
  }

  @media (forced-colors: active) {
    [part~='popover'] {
      border-color: CanvasText;
      background: Canvas;
    }
  }
`;
