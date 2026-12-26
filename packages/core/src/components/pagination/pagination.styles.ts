import { css } from 'lit';

export const styles = css`
  :host {
    /* Sizes sit between the --bb-space-* steps; override with --bb-pagination-size. */
    --_size: var(--bb-pagination-size, 44px);
    display: block;
    font: var(--bb-text-label);
    color: var(--bb-ink);
  }
  :host([size='sm']) {
    --_size: var(--bb-pagination-size, 36px);
  }
  [part~='list'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--bb-space-1);
    margin: 0;
    padding: 0;
    list-style-type: '';
  }
  .item {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    min-inline-size: var(--_size);
    block-size: var(--_size);
    padding-inline: var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid transparent;
    border-radius: var(--bb-radius-md);
    background: transparent;
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    text-decoration: none;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      translate var(--bb-dur) var(--bb-ease),
      background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-exit),
      border-color calc(var(--bb-dur) * 0.4) var(--bb-ease-exit),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  @media (hover: hover) {
    .item:hover:not([aria-disabled='true'], [aria-current]) {
      border-color: var(--bb-line);
      background: var(--bb-surface);
      translate: 0 -1px;
    }
  }
  .item:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    --bb-shadow-small: none;
  }
  .item[aria-current] {
    border-color: var(--bb-line);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    animation: hop var(--bb-dur) var(--bb-ease);
  }
  @keyframes hop {
    from {
      translate: 0 calc(var(--bb-distance) * -0.5);
    }
  }
  .item[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .gap {
    display: grid;
    place-items: center;
    min-inline-size: calc(var(--_size) * 0.6);
    color: var(--bb-ink-2);
  }
  .of {
    padding-inline: var(--bb-space-2);
    font-variant-numeric: tabular-nums;
  }
  svg {
    inline-size: 18px;
    block-size: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  svg:dir(rtl) {
    scale: -1 1;
  }
  @media (forced-colors: active) {
    .item[aria-current] {
      border-width: 4px;
      border-color: Highlight;
    }
  }
`;
