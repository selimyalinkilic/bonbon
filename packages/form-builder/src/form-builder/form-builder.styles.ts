import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    inline-size: 100%;
    min-inline-size: 0;
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  :host([disabled]) .body {
    opacity: 0.6;
  }
  :host([data-state='active']) {
    user-select: none;
  }
  .base,
  .body,
  .try {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--bb-space-4);
  }
  .wide {
    grid-template-columns: 12.5rem minmax(0, 1fr) 17rem;
    align-items: start;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: var(--bb-space-1);
  }
  [part~='preview'] {
    margin-inline-start: auto;
  }
  .tool {
    display: grid;
    place-items: center;
    inline-size: var(--bb-hit, 2.75rem);
    block-size: var(--bb-hit, 2.75rem);
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    cursor: pointer;
  }
  .tool[aria-disabled='true'] {
    opacity: 0.4;
    cursor: default;
  }
  svg {
    display: block;
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  h2,
  h3 {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .name {
    font-weight: 700;
  }

  [part~='palette'],
  [part~='settings'] {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--bb-space-3);
  }
  .types {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2);
  }
  .wide .types {
    flex-direction: column;
  }
  .type,
  .ghost {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    box-sizing: border-box;
    min-block-size: var(--bb-hit, 2.75rem);
    padding: var(--bb-space-1) var(--bb-space-3);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    color: var(--bb-ink);
    font: inherit;
    text-align: start;
  }
  .type {
    cursor: grab;
    /* A drag must not mark the texts it passes. */
    user-select: none;
    transition: translate calc(var(--bb-dur) * 0.5) var(--bb-ease);
  }
  .ghost {
    position: fixed;
    z-index: 1;
    /* It follows the pointer in every direction of writing. */
    inset: 0 auto auto 0;
    translate: calc(var(--_x) + 10px) calc(var(--_y) + 10px);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-small);
    pointer-events: none;
  }

  [part~='canvas'],
  .try,
  .wide [part~='settings'],
  .body > [part~='settings'] {
    box-sizing: border-box;
    padding: var(--bb-space-4);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
  }
  [part~='canvas'] {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: var(--bb-space-4);
    min-block-size: 14rem;
  }
  [part~='canvas'][data-on] {
    background: color-mix(in srgb, var(--bb-accent) 18%, var(--bb-surface));
  }
  .empty {
    align-self: center;
    margin: 0;
    padding: var(--bb-space-5);
    text-align: center;
  }
  .card {
    position: relative;
  }
  .face {
    position: relative;
    padding: var(--bb-space-2);
    border-radius: var(--bb-radius-sm);
  }
  .pick {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    margin: 0;
    padding: 0;
    border: 2px solid transparent;
    border-radius: inherit;
    background: none;
    cursor: pointer;
  }
  .card[data-chosen] .pick {
    border-color: var(--bb-ink);
    border-style: dashed;
  }
  .card [part~='settings'] {
    padding: var(--bb-space-4) var(--bb-space-2);
  }
  /* Where the dragged field will land. */
  .card[data-before]::before,
  .card[data-after]::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    block-size: 4px;
    border-radius: 2px;
    background: var(--bb-ink);
  }
  .card[data-before]::before {
    inset-block-start: -4px;
  }
  .card[data-after]::after {
    inset-block-end: -4px;
  }
  .rule {
    margin: var(--bb-space-2) 0 0;
    font-size: 0.875rem;
    color: var(--bb-ink-2);
    overflow-wrap: anywhere;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2);
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
    gap: var(--bb-space-3);
  }
  [role='status'] {
    margin: 0;
  }
  .type:focus-visible,
  .tool:focus-visible,
  .pick:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  @media (hover: hover) {
    .type:hover {
      translate: 0 -2px;
    }
    .pick:hover,
    .tool:not([aria-disabled='true']):hover {
      background: color-mix(in srgb, var(--bb-ink) 8%, transparent);
    }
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
