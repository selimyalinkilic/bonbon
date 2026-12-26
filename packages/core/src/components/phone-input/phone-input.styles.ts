import { css } from 'lit';

/** On top of the bb-input styles and the list of bb-select, which here holds a search field too. */
export const styles = css`
  [part~='field'] {
    anchor-name: --bb-list-anchor;
    padding-inline-start: 4px;
  }
  [part~='input'] {
    font-variant-numeric: tabular-nums;
  }
  [part~='country'] {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-1);
    block-size: calc(var(--_h) - 12px);
    padding-inline: var(--bb-space-2);
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    color: var(--bb-ink);
    font: inherit;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }
  [part~='country']:disabled {
    cursor: not-allowed;
  }
  [part~='country'] svg {
    inline-size: 14px;
    block-size: 14px;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  [part~='country'][aria-expanded='true'] svg {
    rotate: 180deg;
  }
  .flag {
    font-size: 1.25em;
    line-height: 1;
  }
  @media (hover: hover) {
    [part~='country']:hover:not(:disabled) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  [part~='listbox'] {
    padding: 0;
    overflow: hidden;
    max-block-size: none;
  }
  [part~='search'] {
    display: block;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 44px;
    padding-inline: var(--bb-space-3);
    border: 0;
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: max(16px, 1em);
  }
  [part~='search']:focus-visible {
    outline: none;
    background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
  }
  [part~='search']::placeholder {
    color: var(--bb-ink-2);
    opacity: 1;
  }
  .options {
    overflow: auto;
    overscroll-behavior: contain;
    max-block-size: min(16rem, 40vh);
    padding: var(--bb-space-1);
  }
  .option {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-block-size: 2.25rem;
    padding: 2px var(--bb-space-3);
    border-radius: var(--bb-radius-sm);
    cursor: pointer;
    content-visibility: auto;
    contain-intrinsic-block-size: auto 2.25rem;
  }
  .option > :nth-child(2) {
    flex: 1;
  }
  .option[data-active] {
    background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    outline: 3px solid var(--bb-ink);
    outline-offset: -3px;
  }
  .option[aria-selected='true'] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  .empty {
    padding: var(--bb-space-2) var(--bb-space-3);
    color: var(--bb-ink-2);
  }
  @media (forced-colors: active) {
    .option[aria-selected='true'] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
`;
