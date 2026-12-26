import { css } from 'lit';

/**
 * The size of the native thumb decides which value a press picks. No standard selector reaches it:
 * these are the only names browsers have for the parts of a range input.
 */
// eslint-disable-next-line bonbon/no-vendor-prefix
export const nativeThumb = css`
  [part~='input']::-webkit-slider-runnable-track {
    block-size: 100%;
  }
  [part~='input']::-webkit-slider-thumb {
    appearance: none;
    inline-size: var(--_thumb);
    block-size: 100%;
  }
  [part~='input']::-moz-range-thumb {
    box-sizing: border-box;
    inline-size: var(--_thumb);
    block-size: 100%;
    border: 0;
  }
`;

const slider = css`
  :host {
    /* Sizes between the --bb-space-* steps; the thumb stays above the 24px WCAG 2.2 minimum. */
    --_thumb: var(--bb-slider-thumb-size, 28px);
    --_track: var(--bb-slider-track-size, 14px);
    --_dir: 1;
    --_at: 0;
    display: inline-block;
    inline-size: 20rem;
    max-inline-size: 100%;
    vertical-align: top;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([size='sm']) {
    --_thumb: var(--bb-slider-thumb-size, 24px);
    --_track: var(--bb-slider-track-size, 10px);
  }
  :host([size='lg']) {
    --_thumb: var(--bb-slider-thumb-size, 36px);
    --_track: var(--bb-slider-track-size, 18px);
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
    position: relative;
    display: flex;
    align-items: center;
    block-size: calc(var(--_thumb) + var(--bb-space-4));
    container-type: inline-size;
  }

  /* The native input does the work and is not seen. Its thumb has the size of the drawn one, so
     a press always lands on what the eye sees. */
  [part~='input'] {
    position: absolute;
    inset: 0;
    z-index: 1;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    appearance: none;
    background: none;
    opacity: 0;
    cursor: pointer;
    touch-action: pan-y;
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

  /* 100cqi is the width of the field: the thumb travels that, less its own size. */
  .moves {
    position: absolute;
    translate: calc(var(--_at) * var(--_dir) * (100cqi - var(--_thumb))) 0;
    transition: translate var(--bb-dur) var(--bb-ease);
  }
  /* Near an end the bounce would leave the track, and make a narrow page scroll sideways. */
  .flat .moves {
    transition-timing-function: var(--bb-ease-calm);
  }
  .rail {
    inset-inline-start: 0;
    pointer-events: none;
  }
  /* As wide as the slider and ending at the middle of the thumb; the track cuts off the rest. */
  [part~='fill'] {
    inset-block: 0;
    inset-inline-start: calc(var(--_thumb) / 2 - var(--bb-line-width, 2px) - 100cqi);
    inline-size: 100cqi;
    background: var(--bb-accent);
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

  /* Any transition would leave the thumb behind the finger. Between a few large steps it has to
     jump, and there a short one looks better. */
  :host([data-dragging]) .moves,
  :host([data-resizing]) .moves,
  :host(:not([data-ready])) .moves {
    transition: none;
  }
  :host([data-dragging]) .coarse .moves {
    transition: translate var(--bb-dur-press) var(--bb-ease-exit);
  }
  @media (hover: hover) {
    [part~='input']:hover:not(:active, :disabled) ~ .rail [part~='thumb'] {
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  [part~='input']:active:not(:disabled) ~ .rail [part~='thumb'] {
    /* Half the depth: at rest it has the small shadow, which is half as long. */
    translate: calc(var(--bb-depth) / 2) calc(var(--bb-depth) / 2);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }
  [part~='input']:focus-visible ~ .rail [part~='thumb'] {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 3px;
  }

  :host([disabled]) {
    opacity: 0.45;
  }
  :host([disabled]) [part~='input'] {
    cursor: not-allowed;
  }

  @media (forced-colors: active) {
    [part~='fill'] {
      background: Highlight;
    }
    [part~='thumb'] {
      background: ButtonFace;
    }
    [part~='input']:focus-visible ~ .rail [part~='thumb'] {
      outline-color: Highlight;
    }
    :host([disabled]) [part~='fill'] {
      background: GrayText;
    }
  }
`;

export const styles = [slider, nativeThumb];
