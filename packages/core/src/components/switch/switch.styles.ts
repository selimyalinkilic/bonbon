import { css } from 'lit';

export const styles = css`
  :host {
    --_w: var(--bb-switch-width, 58px);
    --_h: var(--bb-switch-height, 32px);
    --_thumb: calc(var(--_h) - 10px);
    --_dir: 1;
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-3);
    vertical-align: middle;
    font: var(--bb-text-body);
    color: var(--bb-ink);
    cursor: pointer;
  }
  :host(:dir(rtl)) {
    --_dir: -1;
  }
  :host(:focus-visible) {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
    border-radius: var(--bb-radius-sm);
  }

  /* Metrics: the brand-book track (58x32, 3px inset thumb) sits between --bb-space-* steps,
     so they stay component-level; override through --bb-switch-width / --bb-switch-height. */
  [part~='track'] {
    position: relative;
    flex: none;
    inline-size: var(--_w);
    block-size: var(--_h);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-bg);
    box-shadow: var(--bb-shadow-rest);
    transition:
      background-color 200ms var(--bb-ease-exit),
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  [part~='thumb'] {
    position: absolute;
    inset-block-start: 3px;
    inset-inline-start: 3px;
    display: grid;
    place-items: center;
    inline-size: var(--_thumb);
    block-size: var(--_thumb);
    border-radius: 50%;
    background: var(--bb-ink);
    color: var(--bb-bg);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      inline-size calc(var(--bb-dur) * 0.5) var(--bb-ease),
      background-color 200ms var(--bb-ease-exit);
  }
  :host([checked]) [part~='track'] {
    background: var(--bb-accent);
  }
  :host([checked]) [part~='thumb'] {
    translate: calc((var(--_w) - var(--_thumb) - 10px) * var(--_dir)) 0;
    background: var(--bb-on-accent);
    color: var(--bb-accent);
  }
  [part~='label'] {
    display: inline-block;
  }

  /* Tiny state icons that draw on. The old one is gone before the new one starts, so the two
     never cross and no dot of a half-erased stroke stays behind. */
  .icon {
    --_swap: calc(var(--bb-dur) * 0.15);
    position: absolute;
    inline-size: 60%;
    block-size: 60%;
    opacity: 0;
    transition: opacity var(--_swap) var(--bb-ease-exit);
  }
  .icon path {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    transition: stroke-dashoffset 0s linear var(--_swap);
  }
  :host(:not([checked])) .icon-off,
  :host([checked]) .icon-on {
    opacity: 1;
    transition: opacity 0s linear var(--_swap);
  }
  :host(:not([checked])) .icon-off path,
  :host([checked]) .icon-on path {
    stroke-dashoffset: 0;
    transition: stroke-dashoffset calc(var(--bb-dur) * 0.6) var(--bb-ease-calm) var(--_swap);
  }

  @media (hover: hover) {
    :host(:hover:not(:active, [disabled])) [part~='track'] {
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
  /* Held: the track sinks and the thumb stretches (22 to 28px at the default size). */
  :host(:active:not([disabled])) [part~='track'] {
    translate: var(--bb-depth) var(--bb-depth);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: 200ms, var(--bb-dur-press), var(--bb-dur-press);
  }
  :host(:active:not([disabled])) [part~='thumb'] {
    inline-size: calc(var(--_thumb) + 6px);
  }
  :host([checked]:active:not([disabled])) [part~='thumb'] {
    translate: calc((var(--_w) - var(--_thumb) - 16px) * var(--_dir)) 0;
  }

  /* Disabled never moves. */
  :host([disabled]) {
    cursor: not-allowed;
    opacity: 0.45;
  }
  :host([disabled]) [part~='track'],
  :host([disabled]) [part~='thumb'] {
    translate: none;
    transition: none;
  }
  :host([disabled][checked]) [part~='thumb'] {
    translate: calc((var(--_w) - var(--_thumb) - 10px) * var(--_dir)) 0;
  }
  @media (forced-colors: active) {
    [part~='track'] {
      border-color: CanvasText;
    }
    [part~='thumb'] {
      background: CanvasText;
      color: Canvas;
    }
    :host([checked]) [part~='track'] {
      background: Highlight;
    }
    :host([checked]) [part~='thumb'] {
      background: HighlightText;
      color: Highlight;
    }
  }
`;
