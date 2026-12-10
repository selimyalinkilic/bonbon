import { css } from 'lit';

/** Closed state: exits are faster than entrances and never overshoot. */
export const springClose = css`
  .spring:not(:popover-open, [open]) {
    opacity: 0;
    translate: 0 var(--bb-distance);
    scale: 0.96;
    transition-duration: var(--bb-dur-exit);
    transition-timing-function: var(--bb-ease-exit);
  }
`;
