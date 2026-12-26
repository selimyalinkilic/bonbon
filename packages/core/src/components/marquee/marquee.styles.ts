import { css } from 'lit';

export const styles = css`
  :host {
    /* Override with --bb-marquee-gap. */
    --_gap: var(--bb-marquee-gap, var(--bb-space-5));
    position: relative;
    display: block;
    font: var(--bb-text-title);
    color: var(--bb-ink);
  }
  [part~='base'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
    padding-block: var(--bb-space-3);
    overflow: hidden;
  }
  :host([data-moving]) [part~='base'] {
    flex-wrap: nowrap;
    mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
  }
  :host([data-moving]) ::slotted(*) {
    flex: none;
    animation: go-by var(--bb-marquee-time) linear var(--bb-marquee-delay) infinite;
  }
  @keyframes go-by {
    from {
      translate: var(--bb-marquee-from) 0;
    }
    to {
      translate: var(--bb-marquee-to) 0;
    }
  }
  :host([data-moving][reverse]) ::slotted(*) {
    animation-direction: reverse;
  }
  :host([data-moving]) [part~='base']:is(:hover, :focus-within) ::slotted(*),
  :host([data-paused]) ::slotted(*) {
    animation-play-state: paused;
  }
  [part~='toggle'] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    z-index: 1;
    display: grid;
    place-items: center;
    inline-size: 32px;
    block-size: 32px;
    padding: 0;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: 50%;
    background: var(--bb-surface);
    color: var(--bb-ink);
    cursor: pointer;
    opacity: 0.8;
    transition: opacity calc(var(--bb-dur) * 0.4) var(--bb-ease-exit);
  }
  [part~='toggle']:is(:hover, :focus-visible) {
    opacity: 1;
  }
  [part~='toggle']:focus-visible {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: 2px;
  }
  svg {
    inline-size: 14px;
    block-size: 14px;
    fill: currentColor;
  }
`;
