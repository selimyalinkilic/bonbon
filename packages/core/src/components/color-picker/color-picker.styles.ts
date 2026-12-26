import { css } from 'lit';

export const styles = css`
  [part~='field'] {
    anchor-name: --bb-list-anchor;
    padding-inline-start: 6px;
  }
  [part~='input'] {
    font-family: var(--bb-font-mono);
  }
  button {
    margin: 0;
    padding: 0;
    cursor: pointer;
    touch-action: manipulation;
  }
  [part~='open'],
  [part~='swatch'] {
    display: grid;
    overflow: hidden;
    box-sizing: border-box;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
  }
  .color {
    /* Colors as images: forced colors replace background colors, and here the color is the content. */
    background: linear-gradient(var(--_color), var(--_color));
  }
  [part~='open'] {
    flex: none;
    inline-size: calc(var(--_h) - 16px);
    block-size: calc(var(--_h) - 16px);
    transition: scale var(--bb-dur) var(--bb-ease);
  }
  /* No color yet: a line across. */
  :host([data-empty]) [part~='open'] .color {
    background: linear-gradient(
      to top right,
      transparent calc(50% - 1px),
      var(--bb-line) calc(50% - 1px) calc(50% + 1px),
      transparent calc(50% + 1px)
    );
  }
  button:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  button:disabled {
    cursor: not-allowed;
  }
  @media (hover: hover) {
    [part~='open']:hover:not(:disabled),
    [part~='swatch']:hover {
      scale: 1.08;
    }
  }
  [part~='popover'] {
    inline-size: 272px;
    max-inline-size: calc(100vw - 16px);
    max-block-size: none;
    padding: var(--bb-space-4);
    border-radius: var(--bb-radius-lg);
  }
  .tools {
    display: grid;
    gap: var(--bb-space-4);
  }
  [part~='area'] {
    position: relative;
    block-size: 160px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background:
      linear-gradient(to top, black, transparent), linear-gradient(to right, white, transparent),
      linear-gradient(var(--_hue), var(--_hue));
    /* Colors run the same way in every language. */
    direction: ltr;
    cursor: crosshair;
    touch-action: none;
  }
  .hue {
    direction: ltr;
    position: relative;
    flex: 1;
    display: grid;
    min-inline-size: 0;
  }
  .hue .thumb {
    inset-block-start: 50%;
    inset-inline-start: calc(12px + (100% - 24px) * var(--_x));
    background: linear-gradient(var(--_hue), var(--_hue));
  }
  [part~='area']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  .thumb {
    position: absolute;
    inset-block-start: var(--_y);
    inset-inline-start: var(--_x);
    box-sizing: border-box;
    inline-size: 24px;
    block-size: 24px;
    translate: -50% -50%;
    border: 3px solid white;
    border-radius: 50%;
    outline: 2px solid var(--_edge, black);
    background: linear-gradient(var(--_color), var(--_color));
    pointer-events: none;
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--bb-space-3);
  }
  [part~='hue'] {
    appearance: none;
    min-inline-size: 0;
    box-sizing: border-box;
    block-size: 24px;
    margin: 0;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: linear-gradient(to right, red, yellow, lime, aqua, blue, magenta, red);
    cursor: pointer;
  }
  [part~='hue']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  [part~='pick'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 36px;
    block-size: 36px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-surface);
    color: inherit;
  }
  [part~='pick'] svg {
    inline-size: 18px;
    block-size: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  [part~='swatches'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2);
  }
  [part~='swatch'] {
    inline-size: 28px;
    block-size: 28px;
    transition: scale var(--bb-dur) var(--bb-ease);
  }
  [part~='swatch'][aria-pressed='true'] {
    box-shadow:
      0 0 0 3px var(--bb-surface),
      0 0 0 5px var(--bb-line);
  }
`;
