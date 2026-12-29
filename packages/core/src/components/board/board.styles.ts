import { css } from 'lit';

import { srOnly } from '../../styles/sr-only.js';

export const styles = css`
  :host {
    display: block;
    /* The columns scroll in here, so a flex row must not size this by them. */
    min-inline-size: 0;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='base'] {
    overflow: auto hidden;
    /* Room for the shadows and the focus rings, which the scrolling box would cut off. */
    margin: calc(var(--bb-space-2) * -1);
    padding: var(--bb-space-2);
  }
  .track {
    display: flex;
    gap: var(--bb-space-4);
    inline-size: max-content;
    min-inline-size: 100%;
  }
  .sr {
    ${srOnly}
  }
`;

export const columnStyles = css`
  :host {
    /* A handle: smaller than --bb-hit so a card stays low, larger than the 24px of WCAG. */
    --_handle: 32px;
    position: relative;
    display: block;
    /* On a phone the edge of the next column shows that there is more. */
    flex: 1 0 min(var(--bb-board-column-size, 17rem), 85vw);
    inline-size: min(var(--bb-board-column-size, 17rem), 85vw);
    color: var(--bb-ink);
  }
  /* The card that moves goes over the columns after its own. */
  :host([data-holding]) {
    z-index: 1;
  }
  [part~='base'] {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: calc(var(--bb-radius-lg) * var(--bb-radius-scale));
    background: color-mix(in srgb, var(--bb-accent) 14%, var(--bb-surface));
  }
  :host([data-target]) [part~='base'] {
    background: color-mix(in srgb, var(--bb-accent) 32%, var(--bb-surface));
  }
  [part~='header'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-block-size: calc(var(--bb-hit, 2.75rem) + var(--bb-space-2));
    padding: var(--bb-space-1) var(--bb-space-3);
  }
  [part~='heading'] {
    min-inline-size: 0;
    font: var(--bb-text-label);
    overflow-wrap: anywhere;
  }
  [part~='heading'] ::slotted(*) {
    /* A reset or a heading style of the page would beat a plain rule for slotted content. */
    margin: 0 !important;
    font: inherit !important;
  }
  [part~='count'] {
    flex: none;
    min-inline-size: 1.75em;
    margin-inline-end: auto;
    padding-inline: var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    font: var(--bb-text-label);
    font-size: 0.8125rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  :host([data-state='invalid']) [part~='count'] {
    border-style: dashed;
    background: var(--bb-pink);
    color: var(--bb-on-pastel);
  }
  [part~='list'],
  .before {
    display: grid;
    align-content: start;
    gap: var(--bb-space-2);
    margin: 0;
    padding: 0 var(--bb-space-2) var(--bb-space-2);
    list-style-type: '';
  }
  [part~='card'] {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: var(--bb-space-1);
    min-inline-size: 0;
    padding: var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
  }
  .movable {
    cursor: grab;
  }
  /* While something moves, the others make room for it. */
  :host([data-sorting]) [part~='card'] {
    transition:
      translate var(--bb-dur) var(--bb-ease-calm),
      rotate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  :host([data-sorting]) [part~='card'].held {
    z-index: 1;
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-hover);
    rotate: 2deg;
  }
  :host([data-sorting]) [part~='card'].dragged {
    cursor: grabbing;
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  /* Picked up with a click: every other place is one to click on. */
  :host([data-choosing]),
  :host([data-choosing]) [part~='card'] {
    cursor: pointer;
  }
  @media (hover: hover) {
    :host([data-choosing]) [part~='card']:not(.held):hover,
    :host([data-choosing]) [part~='empty']:hover {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    }
  }
  .content {
    flex: 1;
    min-inline-size: 0;
    padding: var(--bb-space-1);
    overflow-wrap: anywhere;
  }
  [part~='handle'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: var(--_handle);
    block-size: var(--_handle);
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    cursor: inherit;
    touch-action: none;
  }
  [part~='handle']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 0;
  }
  @media (hover: hover) {
    [part~='handle']:hover {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
      color: var(--bb-ink);
    }
  }
  svg {
    inline-size: 20px;
    block-size: 20px;
    fill: currentColor;
  }
  [part~='empty'] {
    margin: 0 var(--bb-space-2) var(--bb-space-2);
    padding: var(--bb-space-4) var(--bb-space-2);
    border: var(--bb-line-width, 2px) dashed;
    border-color: color-mix(in srgb, var(--bb-line) 45%, transparent);
    border-radius: var(--bb-radius-md);
    color: var(--bb-ink-2);
    text-align: center;
  }
  :host([data-target]) [part~='empty'] {
    display: none;
  }
  slot[name='footer']::slotted(*) {
    margin: 0 var(--bb-space-2) var(--bb-space-2) !important;
  }
  /* The markup of the server, before every card has its row: as high as with it. */
  .before ::slotted(*) {
    box-sizing: border-box;
    min-block-size: calc(var(--_handle) + var(--bb-space-2) * 2 + var(--bb-line-width, 2px) * 2);
    /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
    padding: calc(var(--bb-space-2) + var(--bb-space-1)) !important;
    padding-inline-end: calc(var(--_handle) + var(--bb-space-2) + var(--bb-space-1) * 2) !important;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
  }
  .sr {
    ${srOnly}
  }
  @media (forced-colors: active) {
    .held {
      outline: 3px solid Highlight;
    }
  }
`;
