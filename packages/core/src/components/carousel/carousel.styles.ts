import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    color: var(--bb-ink);
  }
  [part~='track'] {
    display: flex;
    gap: var(--bb-carousel-gap, var(--bb-space-4));
    /* Room for the shadows of the slides, which a scrolling box cuts off. */
    padding: 6px;
    margin: -6px;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scroll-snap-type: inline mandatory;
    scroll-padding-inline: 6px;
    scrollbar-width: none;
    border-radius: var(--bb-radius-md);
  }
  [part~='track']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  ::slotted(*) {
    flex: 0 0
      calc(
        (100% - (var(--_view, 1) - 1) * var(--bb-carousel-gap, var(--bb-space-4))) / var(--_view, 1)
      );
    min-inline-size: 0;
    box-sizing: border-box;
    scroll-snap-align: start;
  }
  [part~='controls'] {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--bb-space-3);
    margin-block-start: var(--bb-space-4);
  }
  button {
    margin: 0;
    padding: 0;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }
  button:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
    /* The ring stands in for the hard shadow: together they are one dark blot. */
    --bb-shadow-small: none;
  }
  .arrow {
    display: grid;
    place-items: center;
    inline-size: 44px;
    block-size: 44px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-surface);
    box-shadow: var(--bb-shadow-small);
    transition:
      translate var(--bb-dur) var(--bb-ease),
      background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-exit),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  .arrow[aria-disabled='true'] {
    opacity: 0.4;
    box-shadow: none;
    cursor: not-allowed;
  }
  @media (hover: hover) {
    .arrow:hover:not([aria-disabled='true']) {
      background: var(--bb-accent);
      color: var(--bb-on-accent);
      translate: 0 -1px;
    }
  }
  .arrow:active:not([aria-disabled='true']) {
    translate: 0 2px;
    box-shadow: none;
  }
  svg {
    inline-size: 20px;
    block-size: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  svg:dir(rtl) {
    scale: -1 1;
  }
  [part~='dots'] {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
  /* The dot is small, the button around it is not. */
  .dot {
    display: grid;
    place-items: center;
    min-inline-size: 24px;
    block-size: 24px;
    border: 0;
    border-radius: var(--bb-radius-pill);
    background: none;
  }
  .dot::before {
    content: '';
    box-sizing: border-box;
    inline-size: 12px;
    block-size: 12px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-surface);
    transition:
      inline-size var(--bb-dur) var(--bb-ease),
      background-color calc(var(--bb-dur) * 0.4) var(--bb-ease-exit);
  }
  .dot[aria-current]::before {
    inline-size: 28px;
    background: var(--bb-accent);
  }
  @media (forced-colors: active) {
    .dot[aria-current]::before {
      background: Highlight;
    }
  }
`;
