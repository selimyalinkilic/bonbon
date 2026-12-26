import { css } from 'lit';

import { slideIndicator } from '../../motion/primitives/slide-indicator.js';

export const styles = css`
  :host {
    --_pad: 3px;
    display: inline-block;
    max-inline-size: 100%;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-bg);
    box-shadow: var(--bb-shadow-small);
    vertical-align: middle;
  }
  /* Sizes: fixed px metrics between --bb-space-* steps, inherited by the segments (light DOM). */
  :host([size='sm']) {
    --_seg-pad-block: 6px;
    --_seg-pad-inline: 10px;
    --_seg-font-size: 11px;
  }
  :host([size='lg']) {
    --_seg-pad-block: 12px;
    --_seg-pad-inline: 18px;
    --_seg-font-size: 14px;
  }
  :host([disabled]) {
    opacity: 0.45;
    box-shadow: none;
  }
  /* The base has no border, so the indicator offsets measured from it are exact. */
  [part~='base'] {
    position: relative;
    display: flex;
    padding: var(--_pad);
    /* The shared contrast and forced-colors sheets give every base a border; the host has it here. */
    border: 0;
  }
  [part~='indicator'] {
    inset-block: var(--_pad);
    border-radius: calc(var(--bb-radius-md) - 4px);
    background: var(--bb-ink);
    pointer-events: none;
  }
  /* No slide on first paint: the indicator appears under the selection, then follows it. */
  :host(:not([data-ready])) [part~='indicator'] {
    transition: none;
  }
  slot {
    display: contents;
  }
  @media (forced-colors: active) {
    [part~='indicator'] {
      background: Highlight;
    }
  }
`;

export const segmentStyles = css`
  :host {
    --_pad-block: var(--bb-segment-padding-block, var(--_seg-pad-block, 9px));
    --_pad-inline: var(--bb-segment-padding-inline, var(--_seg-pad-inline, 14px));
    --_font-size: var(--bb-segment-font-size, var(--_seg-font-size, 12px));
    position: relative;
    flex: 1 1 auto;
    display: block;
    cursor: pointer;
    text-align: center;
    border-radius: calc(var(--bb-radius-md) - 4px);
    font: var(--bb-text-eyebrow);
    font-size: var(--_font-size);
    letter-spacing: 0.04em;
    color: var(--bb-ink);
  }
  :host(:focus-visible) {
    outline: 3px solid var(--bb-ink);
    outline-offset: 3px;
  }
  [part~='segment'] {
    display: block;
    padding: var(--_pad-block) var(--_pad-inline);
    /* Breaks only where the row has no room for the whole label. */
    overflow-wrap: anywhere;
    hyphens: auto;
    /* Label colors swap at a fraction of the slide. */
    transition: color calc(var(--bb-dur) * 0.3) var(--bb-ease-calm);
  }
  :host([data-state='active']) [part~='segment'] {
    color: var(--bb-bg);
  }
  :host([aria-disabled='true']) {
    cursor: not-allowed;
  }
  :host([disabled]) {
    opacity: 0.55;
  }
  @media (forced-colors: active) {
    :host([data-state='active']) [part~='segment'] {
      color: HighlightText;
      /* Without this Chromium paints a Canvas plate behind the text, which hides it. */
      forced-color-adjust: none;
    }
  }
`;

export const allStyles = [slideIndicator, styles];
