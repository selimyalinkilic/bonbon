import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    inline-size: 100%;
    min-inline-size: 0;
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  [part~='stage'] {
    display: grid;
    /* The column may be narrower than the picture. */
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
    box-sizing: border-box;
    min-block-size: 6rem;
    padding: var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    /* A quiet pattern, so that clear parts of a picture are seen as such. */
    background: repeating-conic-gradient(
        color-mix(in srgb, var(--bb-ink) 10%, var(--bb-surface)) 0 25%,
        var(--bb-surface) 0 50%
      )
      50% / 20px 20px;
    box-shadow: var(--bb-shadow-small);
  }
  /* As large as the picture, so everything on it is placed in percent. */
  .paper {
    position: relative;
    inline-size: fit-content;
    max-inline-size: 100%;
  }
  .ready {
    cursor: crosshair;
    /* One finger draws, two zoom the page. */
    touch-action: pinch-zoom;
    user-select: none;
  }
  .ready[data-tool='select'] {
    cursor: default;
  }
  .ready[data-tool='text'] {
    cursor: text;
  }
  slot {
    display: block;
  }
  slot[hidden] {
    display: none;
  }
  ::slotted(img) {
    display: block;
    inline-size: auto !important;
    block-size: auto !important;
    max-inline-size: 100% !important;
    max-block-size: var(--bb-annotate-size, 32rem) !important;
    margin: 0 !important;
  }
  [part~='drawing'] {
    position: absolute;
    inset: 0;
    display: block;
    inline-size: 100%;
    block-size: 100%;
    overflow: hidden;
    pointer-events: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  /* The file is drawn with the same letters, wherever it is made. */
  text {
    font-family: system-ui, sans-serif;
    font-weight: 700;
    letter-spacing: 0;
  }
  image {
    image-rendering: pixelated;
  }
  /* A thin line is easy to miss with a finger. */
  .hit {
    fill: none;
    stroke: transparent;
    stroke-width: 22px;
    vector-effect: non-scaling-stroke;
    pointer-events: stroke;
  }
  .hit[data-full] {
    pointer-events: all;
  }
  [data-tool='select'] .hit,
  .hit[data-full] {
    cursor: move;
  }
  .ready:not([data-tool='select']) .hit[data-full] {
    cursor: inherit;
  }

  .mark {
    position: absolute;
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 2px;
    background: none;
    pointer-events: none;
    outline-offset: 6px;
  }
  .mark[data-chosen] {
    outline: 2px solid white;
  }
  /* Dark dashes over the white line: one of them is seen on every picture. */
  .mark[data-chosen]::before {
    content: '';
    position: absolute;
    inset: -8px;
    border: 2px dashed var(--bb-on-pastel);
    border-radius: inherit;
  }
  .mark:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
  }
  /* The dot is small, the place to grab it is not. */
  .handle {
    position: absolute;
    inline-size: 32px;
    block-size: 32px;
    translate: -50% -50%;
    cursor: move;
  }
  .handle::before {
    content: '';
    position: absolute;
    inset: 9px;
    box-sizing: border-box;
    border: 2px solid var(--bb-on-pastel);
    border-radius: 50%;
    background: var(--bb-accent);
    transition: scale calc(var(--bb-dur) * 0.6) var(--bb-ease);
  }

  [part~='text'] {
    position: absolute;
    box-sizing: border-box;
    inline-size: 10rem;
    max-inline-size: 100%;
    min-block-size: 2.75rem;
    margin: 0;
    padding: 0 var(--bb-space-3);
    border: 2px solid var(--bb-on-pastel);
    border-radius: var(--bb-radius-sm);
    font-family: system-ui, sans-serif;
    font-weight: 700;
    user-select: text;
  }
  [part~='add'] {
    position: absolute;
    inset-block-start: var(--bb-space-2);
    inset-inline-start: var(--bb-space-2);
    padding: var(--bb-space-2) var(--bb-space-3);
    border: 2px solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    color: var(--bb-ink);
    font: inherit;
  }
  [part~='add']:not(:focus-visible) {
    opacity: 0;
    pointer-events: none;
  }

  .bar,
  .buttons,
  [role='radiogroup'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
  }
  .bar {
    gap: var(--bb-space-2) var(--bb-space-5);
    margin-block-start: var(--bb-space-4);
  }
  .buttons,
  [role='radiogroup'] {
    gap: var(--bb-space-1);
  }
  .choice {
    position: relative;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: var(--bb-hit, 2.75rem);
    block-size: var(--bb-hit, 2.75rem);
    margin: 0;
    padding: 0;
    border: 2px solid transparent;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    cursor: pointer;
    transition:
      background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      scale calc(var(--bb-dur) * 0.6) var(--bb-ease);
  }
  .color {
    inline-size: 2.25rem;
  }
  .choice:active {
    scale: 0.92;
  }
  .choice:has(:checked) {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  .color:has(:checked) {
    background: var(--bb-surface);
  }
  .choice[aria-disabled='true'] {
    opacity: 0.4;
    cursor: default;
    scale: none;
  }
  .choice:has(:focus-visible),
  .choice:focus-visible,
  [part~='text']:focus-visible,
  [part~='add']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  .choice input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .dot {
    box-sizing: border-box;
    inline-size: 1.375rem;
    block-size: 1.375rem;
    border: 2px solid var(--bb-line);
    border-radius: 50%;
  }
  .line {
    inline-size: 1.375rem;
    border-radius: 9px;
    background: currentColor;
  }
  .icon {
    display: block;
    inline-size: 1.375rem;
    block-size: 1.375rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @media (hover: hover) {
    .choice:not(:has(:checked), [aria-disabled='true']):hover {
      background: color-mix(in srgb, var(--bb-ink) 10%, transparent);
    }
    .handle:hover::before {
      scale: 1.25;
    }
  }
  [part~='error'] {
    margin: 0;
    padding: var(--bb-space-3);
    background: var(--bb-surface);
    text-align: center;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: 0;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    .choice:has(:checked) {
      border-color: Highlight;
      outline: 2px solid Highlight;
    }
    .dot,
    .line {
      forced-color-adjust: none;
    }
    .line {
      background: CanvasText;
    }
    .handle::before {
      background: Highlight;
      border-color: CanvasText;
    }
  }
`;
