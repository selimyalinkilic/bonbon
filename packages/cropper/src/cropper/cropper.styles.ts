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
    position: relative;
    box-sizing: border-box;
    block-size: var(--bb-cropper-size, 22rem);
    overflow: hidden;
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
  /* What is dragged here is the frame or the picture, not the page. */
  .ready {
    cursor: grab;
    touch-action: none;
  }
  .ready[data-dragging] {
    cursor: grabbing;
  }
  slot {
    display: block;
    block-size: 100%;
  }
  slot[hidden] {
    display: none;
  }
  ::slotted(img) {
    display: block;
    box-sizing: border-box;
    inline-size: 100% !important;
    block-size: 100% !important;
    max-inline-size: none !important;
    margin: 0 !important;
    padding: var(--bb-space-4) !important;
    object-fit: contain;
  }
  [part~='picture'] {
    position: absolute;
    /* The place is worked out from this corner in every direction of writing. */
    inset: 0 auto auto 0;
    max-inline-size: none;
    pointer-events: none;
  }
  .none {
    visibility: hidden;
  }
  [part~='frame'] {
    position: absolute;
    inset: 0 auto auto 0;
    box-sizing: border-box;
    outline: 2px solid white;
    /* The first ring sets the line off on a light picture, the second dims all around. */
    box-shadow:
      0 0 0 4px var(--bb-on-pastel),
      0 0 0 200vmax color-mix(in srgb, var(--bb-on-pastel) 60%, transparent);
    cursor: move;
  }
  :host([shape='round']) [part~='frame'] {
    border-radius: 50%;
  }
  :host([fixed]) [part~='frame'] {
    pointer-events: none;
  }
  [part~='frame']:has(input:focus-visible) {
    outline: 5px solid var(--bb-accent);
    box-shadow:
      0 0 0 8px var(--bb-on-pastel),
      0 0 0 200vmax color-mix(in srgb, var(--bb-on-pastel) 60%, transparent);
  }
  /* Thirds, while it moves. */
  .thirds {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    opacity: 0;
    pointer-events: none;
    transition: opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  [data-dragging] .thirds {
    opacity: 0.7;
  }
  .thirds::before,
  .thirds::after {
    content: '';
    position: absolute;
    border: 0 solid white;
  }
  .thirds::before {
    inset: 33.33% 0;
    border-block-width: 1px;
  }
  .thirds::after {
    inset: 0 33.33%;
    border-inline-width: 1px;
  }

  /* The dot is small, the place to grab it is not. */
  .handle {
    position: absolute;
    inline-size: 32px;
    block-size: 32px;
    translate: -50% -50%;
  }
  .handle::before {
    content: '';
    position: absolute;
    inset: 8px;
    box-sizing: border-box;
    border: 2px solid var(--bb-on-pastel);
    border-radius: 50%;
    background: var(--bb-accent);
    transition: scale calc(var(--bb-dur) * 0.6) var(--bb-ease);
  }
  @media (hover: hover) {
    .handle:hover::before {
      scale: 1.25;
    }
  }
  .handle:is([data-to='nw'], [data-to='se']) {
    cursor: nwse-resize;
  }
  .handle:is([data-to='ne'], [data-to='sw']) {
    cursor: nesw-resize;
  }
  .handle:is([data-to='n'], [data-to='s']) {
    cursor: ns-resize;
  }
  .handle:is([data-to='e'], [data-to='w']) {
    cursor: ew-resize;
  }
  /* For the keyboard and screen readers; the frame shows their focus. */
  input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }

  [part~='tools'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-3);
    /* Its room is there before the script is, so the page does not move. */
    min-block-size: var(--bb-hit, 2.75rem);
    margin-block-start: var(--bb-space-4);
  }
  bb-slider {
    flex: 1 1 10rem;
    inline-size: auto;
    min-inline-size: 0;
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2);
  }
  /* As tall as the buttons with an icon, which is larger than a line of text. */
  [part~='reset'] {
    --bb-button-padding-block: 11.5px;
  }
  svg {
    display: block;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  [part~='error'] {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: var(--bb-space-4);
    background: var(--bb-surface);
    text-align: center;
  }

  @media (forced-colors: active) {
    .handle::before {
      background: Highlight;
      border-color: CanvasText;
    }
    [part~='frame']:has(input:focus-visible) {
      outline-color: Highlight;
    }
  }
`;
