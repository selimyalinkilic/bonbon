import { css } from 'lit';

export const styles = css`
  :host {
    /* Sizes between the --bb-space-* steps; the thumbs stay above the 24px WCAG 2.2 minimum. */
    --_thumb: var(--bb-range-slider-thumb-size, 28px);
    --_track: var(--bb-range-slider-track-size, 14px);
    --_dir: 1;
    display: inline-block;
    inline-size: 20rem;
    max-inline-size: 100%;
    vertical-align: top;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([size='sm']) {
    --_thumb: var(--bb-range-slider-thumb-size, 24px);
    --_track: var(--bb-range-slider-track-size, 10px);
  }
  :host([size='lg']) {
    --_thumb: var(--bb-range-slider-thumb-size, 36px);
    --_track: var(--bb-range-slider-track-size, 18px);
  }
  :host(:dir(rtl)) {
    --_dir: -1;
  }
  .head {
    display: flex;
    justify-content: space-between;
    gap: var(--bb-space-3);
    font: var(--bb-text-label);
    letter-spacing: var(--bb-tracking-label);
  }
  [part~='value'] {
    margin-inline-start: auto;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  [part~='description'] {
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  [part~='field'] {
    --_low: 0;
    --_high: 1;
    position: relative;
    display: flex;
    align-items: center;
    block-size: calc(var(--_thumb) + var(--bb-space-4));
    container-type: inline-size;
    cursor: pointer;
    touch-action: pan-y;
  }
  /* For the keyboard and assistive technology, as large as the thumb it stands for. The box takes
     the pointer. */
  input {
    position: absolute;
    inset: 0;
    z-index: 1;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    appearance: none;
    background: none;
    opacity: 0;
    cursor: inherit;
    touch-action: inherit;
  }
  [part~='track'] {
    position: relative;
    flex: 1;
    block-size: var(--_track);
    overflow: hidden;
    overflow: clip;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
  }
  /* Two bands as wide as the slider: the colored one ends at the higher thumb, and the plain one
     over it ends at the lower thumb. The track cuts off the rest. */
  [part~='fill'],
  .cover {
    --_at: var(--_high);
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(var(--_thumb) / 2 - var(--bb-line-width, 2px) - 100cqi);
    inline-size: 100cqi;
    background: var(--bb-accent);
  }
  .cover {
    --_at: var(--_low);
    background: var(--bb-surface);
  }
  [part~='fill'],
  .cover,
  .rail {
    translate: calc(var(--_at) * var(--_dir) * (100cqi - var(--_thumb))) 0;
    transition: translate var(--bb-dur) var(--bb-ease-calm);
  }
  .rail {
    --_at: var(--_low);
    position: absolute;
    inset-inline-start: 0;
  }
  .rail.high {
    --_at: var(--_high);
  }
  /* The one that was moved last lies on top. */
  :host([data-thumb='low']) .rail.low {
    z-index: 1;
  }
  [part~='thumb'] {
    display: block;
    inline-size: var(--_thumb);
    block-size: var(--_thumb);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  /* A transition would leave the thumb behind the finger. */
  :host([data-dragging]) :is(.rail, .cover, [part~='fill']),
  :host([data-resizing]) :is(.rail, .cover, [part~='fill']),
  :host(:not([data-ready])) :is(.rail, .cover, [part~='fill']) {
    transition: none;
  }
  @media (hover: hover) {
    :host(:not([data-pressed], [disabled])) [part~='field']:hover [part~='thumb'] {
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  :host([data-pressed][data-thumb='low']) [part~='thumb-low'],
  :host([data-pressed][data-thumb='high']) [part~='thumb-high'] {
    translate: calc(var(--bb-depth) / 2) calc(var(--bb-depth) / 2);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }
  input:focus-visible ~ [part~='thumb'] {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 3px;
  }
  .rail:has(:focus-visible) {
    z-index: 1;
  }
  :host([disabled]) {
    opacity: 0.45;
  }
  :host([disabled]) [part~='field'] {
    cursor: not-allowed;
  }
  @media (forced-colors: active) {
    [part~='fill'] {
      background: Highlight;
    }
    .cover {
      background: Canvas;
    }
    [part~='thumb'] {
      background: ButtonFace;
    }
    input:focus-visible ~ [part~='thumb'] {
      outline-color: Highlight;
    }
    :host([disabled]) [part~='fill'] {
      background: GrayText;
    }
  }
`;
