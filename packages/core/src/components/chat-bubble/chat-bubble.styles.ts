import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink);
  }
  [part~='base'] {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    justify-items: start;
    column-gap: var(--bb-space-3);
  }
  :host([side='end']) [part~='base'] {
    grid-template-columns: minmax(0, 1fr) auto;
    justify-items: end;
  }
  .avatar {
    grid-area: 2 / 1;
    align-self: end;
  }
  :host([side='end']) .avatar {
    grid-area: 2 / 2;
  }
  [part~='name'],
  [part~='bubble'],
  [part~='meta'] {
    grid-column: 2;
    /* Room on the other side tells who speaks, also without color. */
    max-inline-size: min(100%, 34rem);
  }
  :host([side='end']) :is([part~='name'], [part~='bubble'], [part~='meta']) {
    grid-column: 1;
  }
  [part~='name'] {
    grid-row: 1;
    padding-inline: var(--bb-space-2);
    font: var(--bb-text-label);
    font-size: 13px;
  }
  [part~='meta'] {
    grid-row: 3;
    padding-inline: var(--bb-space-2);
    color: var(--bb-ink-2);
    font-size: 13px;
  }
  [part~='bubble'] {
    grid-row: 2;
    position: relative;
    min-block-size: 44px;
    margin-inline-end: var(--bb-space-6);
    padding: 9px var(--bb-space-4);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-md);
    background: var(--bb-surface);
    overflow-wrap: anywhere;
  }
  :host([side='end']) [part~='bubble'] {
    margin-inline: var(--bb-space-6) 0;
    background: var(--bb-accent);
    color: var(--bb-on-accent);
  }
  :host([typing]) [part~='bubble'] {
    display: grid;
    place-items: center;
  }
  /* The corner beside the sender is the tail. */
  :host(:not([joined], [side='end'])) [part~='bubble'] {
    border-end-start-radius: 0;
  }
  :host([side='end']:not([joined])) [part~='bubble'] {
    border-end-end-radius: 0;
  }
  :host([arriving]) [part~='bubble'] {
    transform-origin: 0 100%;
    animation: arrive var(--bb-dur) var(--bb-ease);
  }
  :host([arriving]) [part~='bubble']:dir(rtl) {
    transform-origin: 100% 100%;
  }
  :host([arriving][side='end']) [part~='bubble'] {
    transform-origin: 100% 100%;
  }
  :host([arriving][side='end']) [part~='bubble']:dir(rtl) {
    transform-origin: 0 100%;
  }
  @keyframes arrive {
    from {
      scale: 0.8;
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([arriving]) [part~='bubble'] {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    :host([side='end']) [part~='bubble'] {
      border-width: 4px;
    }
  }
`;
