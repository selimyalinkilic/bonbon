import { css } from 'lit';

import { srOnly } from '../../styles/sr-only.js';

export const styles = css`
  :host {
    display: block;
    inline-size: 100%;
    max-inline-size: var(--bb-signature-max-inline-size, 28rem);
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  [part~='label'] {
    display: block;
    margin-block-end: var(--bb-space-1);
    font: var(--bb-text-label);
  }
  [part~='label']:empty {
    display: none;
  }
  [part~='pad'] {
    position: relative;
    box-sizing: border-box;
    block-size: var(--bb-signature-size, 10rem);
    overflow: hidden;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
    cursor: crosshair;
    /* A finger draws here and does not scroll. */
    touch-action: none;
  }
  svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    pointer-events: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  text {
    fill: currentColor;
    stroke: none;
    font-family: cursive;
  }
  /* The line to sign on. */
  .hint {
    position: absolute;
    inset: auto var(--bb-space-5) var(--bb-space-5);
    padding-block-start: var(--bb-space-1);
    border-block-start: 2px dashed;
    border-color: color-mix(in srgb, var(--bb-ink) 40%, transparent);
    color: var(--bb-ink-2);
    font-size: 0.875rem;
    pointer-events: none;
  }
  .hint[data-off] span {
    visibility: hidden;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--bb-space-2);
    margin-block-start: var(--bb-space-3);
  }
  .typing {
    flex: 1 1 11rem;
    display: grid;
    gap: var(--bb-space-1);
    min-inline-size: 0;
    font: var(--bb-text-label);
  }
  .buttons {
    display: flex;
    gap: var(--bb-space-2);
  }
  input,
  button {
    box-sizing: border-box;
    block-size: var(--bb-hit, 2.75rem);
    margin: 0;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    color: inherit;
  }
  input {
    inline-size: 100%;
    padding-inline: var(--bb-space-3);
    /* Not smaller, or a phone zooms in on it. */
    font: var(--bb-text-body);
    font-size: 1rem;
  }
  button {
    padding-inline: var(--bb-space-3);
    font: var(--bb-text-label);
    cursor: pointer;
    transition: background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-calm);
  }
  button[aria-disabled='true'] {
    border-color: color-mix(in srgb, var(--bb-line) 40%, transparent);
    color: var(--bb-ink-2);
    cursor: default;
  }
  @media (hover: hover) {
    button:not([aria-disabled='true']):hover {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  :is(input, button):focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  /* Not the labels, which have to stay readable. */
  :host([disabled]) :is([part~='pad'], input, button) {
    opacity: 0.5;
    cursor: not-allowed;
  }
  [part~='error'] {
    font: var(--bb-text-label);
  }
  [part~='error']:not(:empty) {
    margin-block-start: var(--bb-space-2);
  }
  .sr {
    ${srOnly}
  }
`;
