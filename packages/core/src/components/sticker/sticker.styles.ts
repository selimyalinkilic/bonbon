import { css } from 'lit';

export const styles = css`
  :host {
    /* Override with --bb-sticker-size and --bb-sticker-tilt. */
    --_size: var(--bb-sticker-size, 88px);
    display: inline-block;
    vertical-align: middle;
    color: var(--bb-on-accent);
    font: var(--bb-text-label);
  }
  :host([size='sm']) {
    --_size: var(--bb-sticker-size, 56px);
  }
  :host([size='lg']) {
    --_size: var(--bb-sticker-size, 128px);
    font: var(--bb-text-title);
  }
  [part~='base'] {
    position: relative;
    display: grid;
    place-items: center;
    inline-size: var(--_size);
    block-size: var(--_size);
    rotate: var(--bb-sticker-tilt, -8deg);
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  svg {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
    fill: var(--bb-accent);
    stroke: var(--bb-line);
    stroke-width: 3;
    stroke-linejoin: round;
  }
  .shadow {
    fill: var(--bb-line);
    translate: 3px 4px;
  }
  .text {
    position: relative;
    max-inline-size: 72%;
    line-height: 1.1;
    text-align: center;
    overflow-wrap: anywhere;
  }
  @media (hover: hover) {
    [part~='base']:hover {
      rotate: calc(var(--bb-sticker-tilt, -8deg) * -1);
    }
  }
  :host([spin]) svg {
    animation: turn calc(var(--bb-dur) * 40) linear infinite;
  }
  :host([spin]) .shadow {
    animation: none;
    display: none;
  }
  :host([data-paused]) svg {
    animation-play-state: paused;
  }
  @keyframes turn {
    to {
      rotate: 360deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([spin]) svg {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    :host {
      color: CanvasText;
    }
    svg {
      fill: Canvas;
      stroke: CanvasText;
    }
  }
`;
