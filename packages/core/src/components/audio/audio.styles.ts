import { css } from 'lit';

export const styles = css`
  :host {
    /* Height of the round button, and of the drawing beside it. */
    --_size: var(--bb-hit, 2.75rem);
    display: block;
    /* The container below has no width of its own, so a flex row would squeeze it to nothing. */
    inline-size: 100%;
    min-inline-size: 0;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='base'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-4);
    container-type: inline-size;
    padding: var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: calc(var(--bb-radius-lg) * var(--bb-radius-scale));
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
  }
  slot[name='cover']::slotted(*) {
    flex: none;
    inline-size: var(--bb-audio-cover-size, 5rem) !important;
    block-size: var(--bb-audio-cover-size, 5rem) !important;
    margin: 0 !important;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    object-fit: cover;
  }
  .main {
    flex: 1;
    display: grid;
    min-inline-size: 0;
  }
  [part~='heading'] {
    font: var(--bb-text-label);
    font-size: 1.1em;
    overflow-wrap: anywhere;
  }
  [part~='description'] {
    margin-block-end: var(--bb-space-1);
    color: var(--bb-ink-2);
    overflow-wrap: anywhere;
  }
  .row,
  .tools {
    display: flex;
    align-items: center;
    gap: var(--bb-space-1);
    min-inline-size: 0;
  }
  .row,
  .tools {
    flex-wrap: wrap;
  }
  .row {
    /* Its room is there before the script is, so the page does not move. */
    min-block-size: calc(var(--_size) + var(--bb-space-1));
  }
  /* The audio element of the page: the browser draws it until the script does. */
  .row ::slotted(audio) {
    inline-size: 100% !important;
    block-size: var(--_size) !important;
  }

  button,
  a {
    display: inline-grid;
    flex: none;
    place-items: center;
    min-inline-size: 2.5rem;
    block-size: 2.5rem;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    font: var(--bb-text-label);
    font-variant-numeric: tabular-nums;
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
  :host(:dir(rtl)) :is(svg.back, svg.forward) {
    scale: -1 1;
  }

  /* A button like all the others: border, hard shadow, and it goes down when pressed. */
  [part~='play'] {
    inline-size: var(--_size);
    block-size: var(--_size);
    margin-inline-end: var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  @media (hover: hover) {
    [part~='play']:hover {
      background: var(--bb-accent);
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-rest);
    }
  }
  [part~='play']:focus-visible {
    outline-offset: 3px;
    box-shadow: none;
  }
  [part~='play']:active {
    translate: 2px 2px;
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }

  [part~='time'] {
    padding-inline: var(--bb-space-2);
    font: var(--bb-text-label);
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
    block-size: var(--_size);
  }
  [part~='seek'] {
    flex: 1 1 9rem;
    min-inline-size: 0;
  }
  [part~='volume'] {
    inline-size: 4.5rem;
    margin-inline: var(--bb-space-1);
  }
  .line,
  .wave {
    box-sizing: border-box;
    inline-size: 100%;
    /* The line of a recording fills up in the direction it is played, also in Hebrew. */
    stroke: none;
  }
  :host(:dir(rtl)) :is(.line, .wave) {
    scale: -1 1;
  }
  .line {
    block-size: 0.75rem;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
  }
  .loaded {
    fill: color-mix(in srgb, var(--bb-accent) 35%, transparent);
  }
  .done {
    fill: var(--bb-accent);
  }
  .wave {
    block-size: 100%;
    border-radius: var(--bb-radius-sm);
    fill: color-mix(in srgb, var(--bb-ink) 50%, var(--bb-surface));
  }
  .wave .done {
    fill: color-mix(in srgb, var(--bb-accent) 55%, var(--bb-surface));
  }
  .wave .heard {
    fill: var(--bb-ink);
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
  :has(> input:focus-visible) > svg {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  [part~='failed'] {
    margin: 0;
  }

  /* Little room: the keys and the phone itself change the volume. */
  @container (inline-size < 30rem) {
    [part~='volume'] {
      display: none;
    }
  }

  @container (inline-size < 22rem) {
    /* All of them in one line beside the picture on a phone. */
    .tools {
      gap: 0;
    }
    slot[name='cover']::slotted(*) {
      align-self: flex-start;
      inline-size: calc(var(--bb-audio-cover-size, 5rem) * 0.7) !important;
      block-size: calc(var(--bb-audio-cover-size, 5rem) * 0.7) !important;
    }
  }

  @media (forced-colors: active) {
    .done,
    .wave .heard {
      fill: Highlight;
    }
    .wave .done {
      fill: Canvas;
    }
    .wave {
      fill: CanvasText;
    }
  }
`;
