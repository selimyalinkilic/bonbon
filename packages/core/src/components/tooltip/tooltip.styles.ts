import { css } from 'lit';

export const styles = css`
  :host {
    /* The gap to the anchor and the arrow size are small fixed metrics off the space scale. */
    --_gap: var(--bb-tooltip-gap, 10px);
    --_arrow: 8px;
    display: inline-block;
  }
  :host([hidden]) {
    display: none;
  }
  [part~='anchor'] {
    display: inline-block;
    anchor-name: --bb-tooltip-anchor;
  }

  [part~='tooltip'] {
    position: fixed;
    inset: auto;
    margin: var(--_gap);
    overflow: visible;
    inline-size: max-content;
    max-inline-size: min(var(--bb-tooltip-max-inline-size, 20rem), calc(100vw - var(--_gap) * 2));
    padding: var(--bb-tooltip-padding, var(--bb-space-2) var(--bb-space-3));
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-ink);
    color: var(--bb-bg);
    box-shadow: var(--bb-shadow-small);
    font: var(--bb-text-label);
    letter-spacing: normal;
    text-align: start;
    overflow-wrap: anywhere;
    /* Closed state; exit is opacity only. */
    opacity: 0;
    transition:
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }

  /* Native anchor positioning: the area follows the placement, the try list flips it. */
  :host(:not([data-anchor='js'])) [part~='tooltip'] {
    position-anchor: --bb-tooltip-anchor;
    position-area: top;
  }
  :host([placement='top-start']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: top span-right;
  }
  :host([placement='top-end']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: top span-left;
  }
  :host([placement='bottom']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: bottom;
  }
  :host([placement='bottom-start']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: bottom span-right;
  }
  :host([placement='bottom-end']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: bottom span-left;
  }
  :host([placement='left']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: left;
  }
  :host([placement='left-start']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: left span-bottom;
  }
  :host([placement='left-end']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: left span-top;
  }
  :host([placement='right']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: right;
  }
  :host([placement='right-start']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: right span-bottom;
  }
  :host([placement='right-end']:not([data-anchor='js'])) [part~='tooltip'] {
    position-area: right span-top;
  }

  /* Fallback (Floating UI) writes inset and translate; hold it back until the first position. */
  :host([data-anchor='js']) [part~='tooltip'] {
    margin: 0;
    visibility: hidden;
  }
  :host([data-anchor='js'][data-positioned]) [part~='tooltip'] {
    visibility: visible;
  }

  /* Entrance: pops from the anchor side, scale .9 to 1 and a 4px travel (the starting style).
     The closed state keeps the open geometry, so the exit is opacity only. */
  [part~='tooltip'] {
    --_x: 0px;
    --_y: 0px;
    --_s: 1;
    translate: var(--_shift, 0px) 0;
    transform-origin: 50% 100%;
    transition:
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  [part~='tooltip']:popover-open {
    opacity: 1;
    translate: var(--_shift, 0px) 0;
    transition:
      opacity calc(var(--bb-dur) * 0.6) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.6) var(--bb-ease),
      scale calc(var(--bb-dur) * 0.6) var(--bb-ease),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  @media (prefers-reduced-motion: no-preference) {
    [part~='tooltip'] {
      --_s: 0.9;
      --_y: 4px;
    }
    :host([data-side='bottom']) [part~='tooltip'] {
      --_y: -4px;
      transform-origin: 50% 0;
    }
    :host([data-side='left']) [part~='tooltip'] {
      --_x: 4px;
      --_y: 0px;
      transform-origin: 100% 50%;
    }
    :host([data-side='right']) [part~='tooltip'] {
      --_x: -4px;
      --_y: 0px;
      transform-origin: 0 50%;
    }
  }
  @starting-style {
    [part~='tooltip']:popover-open {
      opacity: 0;
      scale: var(--_s);
    }
    :host(:not([data-anchor='js'])) [part~='tooltip']:popover-open {
      translate: calc(var(--_x) + var(--_shift, 0px)) var(--_y);
    }
  }

  /* A bridge over the gap keeps the tooltip open while the pointer travels to it. */
  [part~='tooltip']::before {
    content: '';
    position: absolute;
    inset: calc(var(--_gap) * -1);
    z-index: -1;
  }

  [part~='arrow'] {
    --_off: calc(var(--_arrow) / -2 - var(--bb-line-width, 2px));
    --_mid: calc(50% - var(--_arrow) / 2 - var(--bb-line-width, 2px));
    position: absolute;
    inline-size: var(--_arrow);
    block-size: var(--_arrow);
    background: var(--bb-ink);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-block-start-color: transparent;
    border-inline-start-color: transparent;
    rotate: 45deg;
    inset-block-end: var(--_off);
    inset-inline-start: var(--_mid);
  }
  :host([data-side='bottom']) [part~='arrow'] {
    inset-block: var(--_off) auto;
    rotate: 225deg;
  }
  /* Left and right name the side of the trigger in physical terms; the rotation is physical too. */
  :host([data-side='left']) [part~='arrow'] {
    inset-block: var(--_mid) auto;
    inset-inline: auto var(--_off);
    rotate: -45deg;
  }
  :host([data-side='right']) [part~='arrow'] {
    inset-block: var(--_mid) auto;
    inset-inline: var(--_off) auto;
    rotate: 135deg;
  }
  :host([data-side='left']:dir(rtl)) [part~='arrow'] {
    inset-inline: var(--_off) auto;
  }
  :host([data-side='right']:dir(rtl)) [part~='arrow'] {
    inset-inline: auto var(--_off);
  }

  @media (forced-colors: active) {
    [part~='tooltip'] {
      background: Canvas;
      color: CanvasText;
      border-color: CanvasText;
    }
    [part~='arrow'] {
      background: Canvas;
      border-color: CanvasText;
      border-block-start-color: transparent;
      border-inline-start-color: transparent;
    }
  }
`;
