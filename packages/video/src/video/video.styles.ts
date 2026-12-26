import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    min-inline-size: 0;
  }
  [part~='base'] {
    display: flex;
    flex-direction: column;
    container-type: inline-size;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-rest);
  }
  [part~='stage'] {
    position: relative;
    display: grid;
    flex: 1;
    min-block-size: 0;
    overflow: clip;
    border-start-start-radius: calc(var(--bb-radius-md) - var(--bb-line-width, 2px));
    border-start-end-radius: calc(var(--bb-radius-md) - var(--bb-line-width, 2px));
    background: black;
    color: white;
  }
  [part~='stage'] > * {
    grid-area: 1 / 1;
    place-self: center;
    /* Safari puts a video in front of what follows it. */
    position: relative;
    z-index: 1;
  }
  /* The page may say "video { max-width: 100% }", but not how large the player is. */
  ::slotted(video) {
    display: block !important;
    grid-area: 1 / 1;
    inline-size: 100% !important;
    block-size: 100% !important;
    min-block-size: 0;
    margin: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    object-fit: contain;
  }
  slot {
    display: contents;
  }

  button,
  a {
    display: inline-grid;
    flex: none;
    place-items: center;
    inline-size: 2.5rem;
    block-size: 2.5rem;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    cursor: pointer;
    transition: background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  @media (hover: hover) {
    :is(button, a):hover {
      background: color-mix(in srgb, var(--bb-accent) 45%, transparent);
    }
  }
  :is(button, a):focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: -2px;
  }
  button[aria-pressed='true'] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  svg {
    inline-size: 1.375rem;
    block-size: 1.375rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  svg.play {
    fill: currentColor;
  }

  /* A button like all the others: border, hard shadow, and it goes down when pressed. */
  [part~='start'] {
    inline-size: 4.5rem;
    block-size: 4.5rem;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-rest);
    animation: bb-video-in var(--bb-dur) var(--bb-ease);
    transition-duration: var(--bb-dur);
    transition-property: translate, box-shadow;
    transition-timing-function: var(--bb-ease);
  }
  [part~='start'] svg {
    inline-size: 2.25rem;
    block-size: 2.25rem;
  }
  @media (hover: hover) {
    [part~='start']:hover {
      background: var(--bb-accent);
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  /* Any picture may be behind it: the light band keeps the ring visible. */
  [part~='start']:focus-visible {
    outline-offset: 3px;
    box-shadow: 0 0 0 3px var(--bb-surface);
  }
  [part~='start']:active {
    translate: var(--bb-depth) var(--bb-depth);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }
  @keyframes bb-video-in {
    from {
      opacity: 0;
      scale: 0.8;
    }
  }
  bb-loading-dots {
    pointer-events: none;
  }
  [part~='failed'] {
    margin: 0;
    padding: var(--bb-space-4);
    background: black;
    font: var(--bb-text-body);
    text-align: center;
  }
  [part~='failed'][hidden] {
    display: none;
  }

  [part~='bar'] {
    display: grid;
    gap: var(--bb-space-1);
    box-sizing: border-box;
    /* Its room is there before the script is, so the page does not move. */
    min-block-size: calc(4.5rem + var(--bb-space-1) + var(--bb-line-width, 2px));
    padding: var(--bb-space-1) var(--bb-space-2);
    border-block-start: var(--bb-line-width, 2px) solid var(--bb-line);
    font: var(--bb-text-label);
  }
  .row,
  .sound {
    display: flex;
    align-items: center;
    gap: var(--bb-space-1);
    min-inline-size: 0;
  }
  /* With everything turned on, a phone needs a second row. */
  .row {
    flex-wrap: wrap;
  }
  .gap {
    flex: 1;
  }
  [part~='time'] {
    padding-inline: var(--bb-space-2);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .total {
    color: var(--bb-ink-2);
  }

  /* The line is a drawing; the native range input on top of it does the work. */
  [part~='seek'],
  [part~='volume'] {
    position: relative;
    display: grid;
    align-items: center;
    block-size: 1.5rem;
    margin-inline: var(--bb-space-2);
  }
  [part~='volume'] {
    inline-size: 5rem;
  }
  .line {
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 0.75rem;
    overflow: hidden;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
    stroke: none;
  }
  .loaded {
    fill: color-mix(in srgb, var(--bb-ink) 18%, transparent);
  }
  .done {
    fill: var(--bb-accent);
    stroke: var(--bb-line);
    stroke-width: 2px;
    vector-effect: non-scaling-stroke;
  }
  :dir(rtl) > .line {
    scale: -1 1;
  }
  input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    appearance: none;
    background: none;
    opacity: 0;
    cursor: pointer;
    touch-action: pan-y;
  }
  :has(> input:focus-visible) > .line {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }

  /* Little room: the keys and the phone itself change the volume. */
  @container (inline-size < 38rem) {
    :host([pip][download]) [part~='volume'] {
      display: none;
    }
  }
  @container (inline-size < 30rem) {
    [part~='volume'],
    .total {
      display: none;
    }
  }

  /* Full screen: the video has it all, and the bar lies on it while it is needed. */
  [part~='base']:fullscreen {
    border: 0;
    border-radius: 0;
    background: black;
    box-shadow: none;
  }
  :fullscreen [part~='stage'] {
    border-radius: 0;
  }
  :fullscreen [part~='bar'] {
    position: absolute;
    inset-block-end: var(--bb-space-4);
    inset-inline: var(--bb-space-4);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    transition: opacity calc(var(--bb-dur) * 0.6) var(--bb-ease-calm);
  }
  .idle {
    cursor: none;
  }
  .idle [part~='bar']:not(:focus-within:has(:focus-visible)) {
    opacity: 0;
  }

  @media (forced-colors: active) {
    .done {
      fill: Highlight;
    }
    .line {
      background: Canvas;
    }
    button[aria-pressed='true'] {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;
