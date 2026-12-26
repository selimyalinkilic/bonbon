import { css } from 'lit';

export const styles = css`
  [part~='field'] {
    anchor-name: --bb-list-anchor;
  }
  [part~='input'] {
    font-variant-numeric: tabular-nums;
  }
  [part~='open'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: calc(var(--_h) - 12px);
    block-size: calc(var(--_h) - 12px);
    margin-inline-end: -4px;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    cursor: pointer;
  }
  [part~='open']:disabled {
    cursor: not-allowed;
  }
  [part~='open'] svg {
    inline-size: 20px;
    block-size: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @media (hover: hover) {
    [part~='open']:hover:not(:disabled) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
  }
  [part~='open'][aria-expanded='true'] {
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  [part~='popover'] {
    min-inline-size: 0;
    max-block-size: none;
    padding: var(--bb-space-2);
    border-radius: var(--bb-radius-lg);
  }
  .columns {
    display: flex;
    gap: var(--bb-space-2);
  }
  [role='listbox'] {
    box-sizing: border-box;
    flex: 1 0 64px;
    block-size: 224px;
    padding: var(--bb-space-1);
    overflow: hidden auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    border-radius: var(--bb-radius-md);
    background: var(--bb-bg);
  }
  [role='listbox']:focus-visible {
    outline: 3px solid var(--bb-ink);
    outline-offset: 0;
  }
  .entry {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    block-size: 36px;
    border: var(--bb-line-width, 2px) solid transparent;
    border-radius: var(--bb-radius-sm);
    color: var(--bb-ink);
    font: var(--bb-text-label);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }
  @media (hover: hover) {
    .entry:hover {
      background: color-mix(in srgb, var(--bb-accent) 35%, transparent);
    }
  }
  .entry[aria-selected='true'] {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
  }
  .entry[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }
  @media (forced-colors: active) {
    .entry[aria-selected='true'] {
      border: 4px solid Highlight;
    }
  }
`;
