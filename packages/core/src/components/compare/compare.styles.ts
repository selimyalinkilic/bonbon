import { css } from 'lit';

import { nativeThumb } from '../slider/slider.styles.js';

const compare = css`
  :host {
    /* Above the 24px of WCAG 2.2 and easy to hit with a finger. */
    --_thumb: 44px;
    display: block;
  }
  [part~='base'] {
    --_at: 50%;
    position: relative;
    display: grid;
    min-block-size: var(--_thumb);
    overflow: hidden;
    overflow: clip;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-lg);
    background: var(--bb-surface);
    user-select: none;
  }
  .before {
    position: absolute;
    inset: 0;
    clip-path: inset(0 calc(100% - var(--_at)) 0 0);
  }
  ::slotted(*) {
    display: block;
    inline-size: 100%;
  }
  slot[name='before']::slotted(*) {
    block-size: 100%;
    object-fit: cover;
  }
  /* Wider than the picture by one thumb: its middle travels from edge to edge. */
  [part~='input'] {
    position: absolute;
    inset-block: 0;
    inset-inline: calc(var(--_thumb) / -2);
    z-index: 1;
    inline-size: calc(100% + var(--_thumb));
    block-size: 100%;
    margin: 0;
    appearance: none;
    background: none;
    opacity: 0;
    cursor: ew-resize;
    touch-action: pan-y;
  }
  [part~='divider'] {
    position: absolute;
    inset-block: 0;
    inset-inline-start: var(--_at);
    inline-size: 0;
    border-inline-start: 4px solid var(--bb-line);
    margin-inline-start: -2px;
    pointer-events: none;
  }
  [part~='handle'] {
    /* Its middle on the middle of the line. */
    position: absolute;
    inset-block-start: calc(50% - var(--_thumb) / 2);
    inset-inline-start: calc(var(--_thumb) / -2 - 2px);
    display: grid;
    place-items: center;
    inline-size: var(--_thumb);
    block-size: var(--_thumb);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  svg {
    inline-size: 24px;
    block-size: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @media (hover: hover) {
    [part~='input']:hover:not(:active) ~ [part~='divider'] [part~='handle'] {
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  [part~='input']:active ~ [part~='divider'] [part~='handle'] {
    translate: calc(var(--bb-depth) / 2) calc(var(--bb-depth) / 2);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }
  /* Two rings: the pictures below can have any color. */
  [part~='input']:focus-visible ~ [part~='divider'] [part~='handle'] {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 3px;
    box-shadow: 0 0 0 3px var(--bb-bg);
  }
  .tag {
    position: absolute;
    inset-block-end: var(--bb-space-3);
    padding: var(--bb-space-1) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
    color: var(--bb-ink);
    font: var(--bb-text-label);
    font-size: 13px;
  }
  .tag:empty {
    display: none;
  }
  [part~='before'] {
    inset-inline-start: var(--bb-space-3);
  }
  [part~='after'] {
    inset-inline-end: var(--bb-space-3);
  }
`;

export const styles = [compare, nativeThumb];
