import { css } from 'lit';

/** Open state of popovers and dialogs (class `spring`): fades and travels in. */
export const springOpen = css`
  .spring {
    transition:
      opacity var(--bb-dur-fade) var(--bb-ease-exit),
      translate var(--bb-dur) var(--bb-ease),
      scale var(--bb-dur) var(--bb-ease),
      overlay var(--bb-dur-exit) allow-discrete,
      display var(--bb-dur-exit) allow-discrete,
      content-visibility var(--bb-dur-exit) allow-discrete;
  }
  .spring:is(:popover-open, [open]) {
    opacity: 1;
    translate: 0 0;
    scale: 1;
  }
  @starting-style {
    .spring:is(:popover-open, [open]) {
      opacity: 0;
      translate: 0 var(--bb-distance);
      scale: 0.96;
    }
  }
`;
