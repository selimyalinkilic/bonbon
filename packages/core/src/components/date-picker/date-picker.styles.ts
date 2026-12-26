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
    max-inline-size: calc(100vw - 16px);
    max-block-size: none;
    padding: 0;
    border-radius: var(--bb-radius-lg);
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
