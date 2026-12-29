import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='list'] {
    display: grid;
    gap: var(--bb-space-2);
    margin: 0;
    padding: 0;
    list-style-type: '';
  }
  [part~='item'] {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-inline-size: 0;
    padding: var(--bb-space-2);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    transition: box-shadow var(--bb-dur) var(--bb-ease);
  }
  /* While something moves, the others make room for it. */
  .sorting [part~='item'] {
    transition:
      translate var(--bb-dur) var(--bb-ease-calm),
      rotate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  .sorting [part~='item'].held {
    z-index: 1;
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-hover);
    rotate: 1deg;
  }
  .sorting [part~='item'].dragged {
    transition: rotate var(--bb-dur) var(--bb-ease);
  }
  /* Picked up with a click: every other place is one to click on. */
  .choosing [part~='item'],
  .choosing [part~='handle'] {
    cursor: pointer;
  }
  @media (hover: hover) {
    .choosing [part~='item']:not(.held):hover {
      background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
    }
  }
  [part~='handle'] {
    flex: none;
    display: grid;
    place-items: center;
    inline-size: 36px;
    block-size: 36px;
    padding: 0;
    border: 0;
    border-radius: var(--bb-radius-sm);
    background: none;
    color: inherit;
    cursor: grab;
    touch-action: none;
  }
  [part~='handle']:active {
    cursor: grabbing;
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
  /* The markup of the server, before every entry has its row: as high as with it. */
  .before {
    display: grid;
    gap: var(--bb-space-2);
  }
  .before ::slotted(*) {
    box-sizing: border-box;
    min-block-size: calc(36px + var(--bb-space-2) * 2 + var(--bb-line-width, 2px) * 2);
    /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
    padding: var(--bb-space-2) !important;
    padding-inline-start: calc(36px + var(--bb-space-2) * 2) !important;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
  }
  .content {
    flex: 1;
    min-inline-size: 0;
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
    .held {
      outline: 3px solid Highlight;
    }
  }
`;
