import { css } from 'lit';

export const styles = css`
  :host {
    /* The gap to the trigger sits between --bb-space-* steps, as in bb-select. */
    --_gap: 6px;
    display: inline-block;
  }
  :host([hidden]) {
    display: none;
  }
  [part~='anchor'] {
    display: inline-block;
    anchor-name: --bb-menu-trigger;
  }

  /* Closed state is the exit: a fade and a 4px step back. */
  [part~='menu'] {
    --_dy: -4px;
    position: fixed;
    inset: auto;
    box-sizing: border-box;
    min-inline-size: 12rem;
    max-inline-size: min(24rem, calc(100vw - var(--bb-space-4)));
    max-block-size: var(--bb-menu-max-block-size, min(24rem, 60vh));
    margin: var(--_gap) 0;
    padding: var(--bb-space-1);
    overflow: auto;
    overscroll-behavior: contain;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    color: var(--bb-ink);
    box-shadow: var(--bb-shadow-rest);
    opacity: 0;
    translate: 0 var(--_dy);
    /* Keeps it on a narrow screen; apart from translate, so it is there from the first frame. */
    transform: translateX(var(--_shift, 0px));
    clip-path: inset(-24px);
    transition:
      opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      translate calc(var(--bb-dur) * 0.4) var(--bb-ease-calm),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  /* It takes the focus after a mouse click, when no item is active yet. */
  [part~='menu']:focus {
    outline: none;
  }
  :host([data-side='top']) [part~='menu'] {
    --_dy: 4px;
  }

  /* span-right and span-left are physical, so right-to-left text swaps them. */
  :host(:not([data-anchor='js'])) [part~='menu'] {
    --_start: span-right;
    --_end: span-left;
    position-anchor: --bb-menu-trigger;
    position-area: bottom var(--_start);
  }
  :host(:not([data-anchor='js'])) [part~='menu']:dir(rtl) {
    --_start: span-left;
    --_end: span-right;
  }
  :host([placement='bottom-end']:not([data-anchor='js'])) [part~='menu'] {
    position-area: bottom var(--_end);
  }
  :host([placement='top-start']:not([data-anchor='js'])) [part~='menu'] {
    position-area: top var(--_start);
  }
  :host([placement='top-end']:not([data-anchor='js'])) [part~='menu'] {
    position-area: top var(--_end);
  }
  :host([data-anchor='js']) [part~='menu'] {
    margin: 0;
    visibility: hidden;
  }
  :host([data-anchor='js'][data-positioned]) [part~='menu'] {
    visibility: visible;
  }

  /* Open: unfolds from the trigger edge. */
  [part~='menu']:popover-open {
    opacity: 1;
    translate: 0 0;
    transform-origin: 50% 0;
    transition:
      opacity calc(var(--bb-dur) * 0.8) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.8) var(--bb-ease),
      scale calc(var(--bb-dur) * 0.8) var(--bb-ease),
      /* Zero under reduced motion: WebKit never finishes a very short one (see bb-select). */
      clip-path calc(var(--bb-dur) * 0.8 - 120ms / 1000) var(--bb-ease),
      overlay calc(var(--bb-dur) * 0.4) allow-discrete,
      display calc(var(--bb-dur) * 0.4) allow-discrete;
  }
  :host([data-side='top']) [part~='menu']:popover-open {
    transform-origin: 50% 100%;
  }
  /* Items stagger in (the index is set by the menu, capped at 8). */
  ::slotted(bb-menu-item) {
    transition:
      opacity calc(var(--bb-dur) * 0.6) var(--bb-ease-exit),
      translate calc(var(--bb-dur) * 0.6) var(--bb-ease);
    transition-delay: calc(min(var(--bb-i, 0), 8) * var(--bb-stagger));
  }
  @media (prefers-reduced-motion: no-preference) {
    @starting-style {
      [part~='menu']:popover-open {
        opacity: 0;
        scale: 1 0.95;
        clip-path: inset(-24px -24px 100% -24px);
      }
      :host([data-side='top']) [part~='menu']:popover-open {
        clip-path: inset(100% -24px -24px -24px);
      }
      [part~='menu']:popover-open ::slotted(bb-menu-item) {
        opacity: 0;
        translate: 0 -4px;
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    @starting-style {
      [part~='menu']:popover-open {
        opacity: 0;
      }
    }
  }

  ::slotted(hr) {
    block-size: 0;
    /* A reset such as "* { margin: 0 }" on the page would beat a plain rule for slotted content. */
    margin: var(--bb-space-2) !important;
    border: 0;
    border-block-start: var(--bb-line-width, 2px) solid;
    border-block-start-color: color-mix(in srgb, var(--bb-line) 20%, transparent);
  }

  @media (forced-colors: active) {
    [part~='menu'] {
      border-color: CanvasText;
      background: Canvas;
    }
    ::slotted(hr) {
      border-color: CanvasText;
    }
  }
`;

export const itemStyles = css`
  :host {
    display: block;
    outline: none;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  :host([hidden]) {
    display: none;
  }
  [part~='item'] {
    display: flex;
    align-items: center;
    gap: var(--bb-space-2);
    min-block-size: 2.25rem;
    padding: var(--bb-space-1) var(--bb-space-3);
    border-radius: var(--bb-radius-sm);
    cursor: pointer;
    user-select: none;
    transition: background-color calc(var(--bb-dur) * 0.3) var(--bb-ease-exit);
  }
  .text {
    flex: 1;
    min-inline-size: 0;
  }
  ::slotted([slot='end']) {
    margin-inline-start: var(--bb-space-4) !important; /* see the hr above */
    color: var(--bb-ink-2);
    font: var(--bb-text-label);
  }
  /* The pointer moves the focus, so there is only ever one active row. */
  :host(:focus) [part~='item'] {
    background: color-mix(in srgb, var(--bb-accent) 30%, var(--bb-surface));
  }
  /* A dot, not a tinted row: that would look like the active one. */
  :host([variant='danger']) [part~='item']::after {
    content: '';
    flex: none;
    inline-size: 10px;
    block-size: 10px;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-pink);
  }
  :host([variant='danger']:focus) [part~='item'] {
    background: color-mix(in srgb, var(--bb-pink) 50%, var(--bb-surface));
  }
  :host(:focus-visible) [part~='item'] {
    outline: 3px solid var(--bb-ink);
    outline-offset: -3px;
  }
  :host([disabled]) [part~='item'] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [part~='check'] {
    flex: none;
    inline-size: 1.1em;
    block-size: 1.1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 3;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    opacity: 0;
    transition:
      stroke-dashoffset calc(var(--bb-dur) * 0.6) var(--bb-ease-calm),
      opacity calc(var(--bb-dur) * 0.2) var(--bb-ease-calm);
  }
  :host([checked]) [part~='check'] {
    stroke-dashoffset: 0;
    opacity: 1;
  }
  @media (forced-colors: active) {
    :host(:focus) [part~='item'] {
      background: Highlight;
      color: HighlightText;
      outline-color: currentColor;
      /* Without this Chromium paints a Canvas plate behind the text, which hides it. */
      forced-color-adjust: none;
    }
  }
`;
