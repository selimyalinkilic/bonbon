import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  :host([disabled]) [part~='field'] {
    opacity: 0.45;
    cursor: not-allowed;
  }
  [part~='label'] {
    font: var(--bb-text-label);
    letter-spacing: var(--bb-tracking-label);
  }
  [part~='description'] {
    color: var(--bb-ink-2);
    font-size: 0.875em;
  }
  [part~='field'] {
    margin-block-start: var(--bb-space-1);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
    transition: box-shadow var(--bb-dur) var(--bb-ease);
  }
  :host([data-state='invalid']) [part~='field'] {
    border-color: var(--bb-pink);
  }
  [part~='field']:has([part~='content'] > :focus-visible) {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 0;
    box-shadow: var(--bb-shadow-rest);
  }
  [part~='toolbar']:not([hidden]) {
    display: block;
    padding: var(--bb-space-2);
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
  }
  .group {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 2px;
    margin-inline-end: var(--bb-space-3);
  }
  button {
    display: grid;
    place-items: center;
    /* A finger needs this much. */
    min-inline-size: 36px;
    block-size: 36px;
    padding: 0;
    border: var(--bb-line-width, 2px) solid transparent;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    font: var(--bb-text-label);
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  button svg {
    inline-size: 20px;
    block-size: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @media (hover: hover) {
    button:hover:not(:disabled) {
      background: color-mix(in srgb, var(--bb-accent) 35%, transparent);
    }
  }
  button[aria-pressed='true'],
  button[aria-pressed='true']:hover,
  .row button[type='submit'] {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2);
    align-items: center;
    padding: var(--bb-space-2);
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
    background: var(--bb-bg);
  }
  .row input {
    flex: 1 1 12rem;
    min-inline-size: 0;
    block-size: 36px;
    padding-inline: var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    color: inherit;
    font: inherit;
  }
  .row button {
    padding-inline: var(--bb-space-3);
    border-color: var(--bb-line);
  }
  .row [role='alert'] {
    flex-basis: 100%;
    font-size: 0.875em;
    font-weight: 600;
  }
  .row [role='alert']:empty {
    display: none;
  }
  .note {
    padding: var(--bb-space-2) var(--bb-space-4);
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
    font-size: 0.875em;
    font-weight: 600;
  }
  img.ProseMirror-selectednode {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  .selectedCell {
    background: color-mix(in srgb, var(--bb-accent) 45%, transparent);
  }
  .area {
    position: relative;
  }
  .placeholder {
    position: absolute;
    inset-block-start: var(--bb-space-3);
    inset-inline: var(--bb-space-4);
    color: var(--bb-ink-2);
    pointer-events: none;
  }
  [part~='content'] {
    max-block-size: var(--bb-editor-max-block-size, 30rem);
    overflow-y: auto;
  }
  [part~='content'] > * {
    box-sizing: border-box;
    min-block-size: var(--bb-editor-min-block-size, 9rem);
    padding: var(--bb-space-3) var(--bb-space-4);
    white-space: pre-wrap;
    word-wrap: break-word;
    font-variant-ligatures: none;
  }
  [part~='content'] > :focus-visible {
    outline: none;
  }
  @media (pointer: coarse) {
    [part~='content'] > *,
    .row input {
      /* iOS zooms into a focused field with smaller text. */
      font-size: max(16px, 1em);
    }
  }
  [part~='error'] {
    font-size: 0.875em;
    font-weight: 600;
  }
  [part~='error']:not(:empty) {
    padding-block-start: var(--bb-space-1);
  }
  @media (forced-colors: active) {
    button[aria-pressed='true'] {
      border: 3px solid Highlight;
    }
  }
`;
