import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='base'] {
    position: relative;
    overflow: auto;
    /* Override with --bb-table-height: then the rows scroll under the header. */
    max-block-size: var(--bb-table-height, none);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-lg);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-rest);
  }
  [part~='base']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    box-shadow: none;
  }
  table {
    inline-size: 100%;
    border-collapse: separate;
    border-spacing: 0;
  }
  caption {
    padding: var(--bb-space-3) var(--bb-space-4);
    font: var(--bb-text-title);
    text-align: start;
  }
  th,
  td {
    padding: var(--bb-space-3) var(--bb-space-4);
    text-align: start;
    vertical-align: middle;
  }
  :host([dense]) :is(th, td) {
    padding-block: var(--bb-space-1);
  }
  .end {
    text-align: end;
    font-variant-numeric: tabular-nums;
  }
  .center {
    text-align: center;
  }
  thead th {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    border-block-end: var(--bb-line-width, 2px) solid var(--bb-line);
    background: color-mix(in srgb, var(--bb-accent) 35%, var(--bb-surface));
    font: var(--bb-text-label);
    white-space: nowrap;
  }
  .sort {
    display: inline-flex;
    align-items: center;
    gap: var(--bb-space-1);
    min-block-size: 28px;
    margin: 0 calc(var(--bb-space-2) * -1);
    padding: 0 var(--bb-space-2);
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .sort:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 0;
  }
  .sort svg {
    inline-size: 14px;
    block-size: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.35;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  [aria-sort='ascending'] .sort svg,
  [aria-sort='descending'] .sort svg {
    opacity: 1;
  }
  [aria-sort='descending'] .sort svg {
    rotate: 180deg;
  }
  @media (hover: hover) {
    .sort:hover {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
    }
    tbody tr:hover > * {
      background: color-mix(in srgb, var(--bb-accent) 15%, var(--bb-surface));
    }
  }
  tbody tr:not(:last-child) > * {
    border-block-end: 1px solid color-mix(in srgb, var(--bb-line) 25%, transparent);
  }
  tbody tr > * {
    transition: background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-exit);
  }
  tbody tr[data-selected] > * {
    background: color-mix(in srgb, var(--bb-accent) 45%, var(--bb-surface));
  }
  .check {
    inline-size: 1px;
    padding-inline-end: 0;
  }
  .check input {
    appearance: none;
    display: grid;
    place-items: center;
    inline-size: 24px;
    block-size: 24px;
    margin: 0;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    cursor: pointer;
  }
  .check input::before {
    content: '';
    inline-size: 12px;
    block-size: 6px;
    margin-block-start: -4px;
    border: 0 solid var(--bb-on-accent);
    border-width: 0 0 3px 3px;
    rotate: -45deg;
    scale: 0;
    transition: scale var(--bb-dur) var(--bb-ease);
  }
  .check input:is(:checked, :indeterminate) {
    background: var(--bb-accent);
  }
  .check input:is(:checked, :indeterminate)::before {
    scale: 1;
  }
  .check input:indeterminate::before {
    block-size: 0;
    margin-block-start: 0;
    border-width: 0 0 3px;
    rotate: 0deg;
  }
  .check input:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  .empty {
    padding: var(--bb-space-6) var(--bb-space-4);
    color: var(--bb-ink-2);
    text-align: center;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    tbody tr[data-selected] > * {
      border-block: 2px solid Highlight;
    }
    .check input::before {
      border-color: CanvasText;
    }
  }
`;
