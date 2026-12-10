import { css } from 'lit';

export const styles = css`
  :host {
    position: relative;
    display: inline-flex;
    --_size: 10px;
    /* One hop cycle; reduced motion keeps the base length so the fade still staggers. */
    --_period: max(calc(var(--bb-dur) * 2), calc(var(--bb-dur-base) * 2));
    /* Stagger between dots: a seventh of the cycle (120ms at the mechanical default). */
    --_step: calc(var(--_period) / 7);
  }
  :host([size='sm']) {
    --_size: 6px;
  }
  :host([size='lg']) {
    --_size: 14px;
  }
  .dots {
    display: inline-flex;
    align-items: center;
    gap: calc(var(--_size) * 0.6);
    padding-block-start: 6px;
    min-block-size: calc(var(--_size) + 6px);
  }
  [part~='dot'] {
    inline-size: var(--_size);
    block-size: var(--_size);
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-radius: var(--bb-radius-pill);
    box-sizing: border-box;
    background: var(--bb-loading-dots-1, var(--bb-accent));
    animation: bb-dots-hop var(--_period) var(--bb-ease-mechanical) infinite;
  }
  [part~='dot']:nth-of-type(2) {
    background: var(--bb-loading-dots-2, var(--bb-pink));
    animation-delay: var(--_step);
  }
  [part~='dot']:nth-of-type(3) {
    background: var(--bb-loading-dots-3, var(--bb-butter));
    animation-delay: calc(var(--_step) * 2);
  }
  :host([data-offscreen]) [part~='dot'] {
    animation-play-state: paused;
  }
  /* Reduced motion: the dots only fade (WCAG 2.3.3: no translate animation, opacity is allowed). */
  @media (prefers-reduced-motion: reduce) {
    [part~='dot'] {
      animation-name: bb-dots-fade;
    }
  }
  @keyframes bb-dots-fade {
    0%,
    100% {
      opacity: 1;
    }
    40% {
      opacity: 0.45;
    }
  }
  /* The hop height follows --bb-distance, which is also 0 under data-motion="reduced". */
  @keyframes bb-dots-hop {
    0%,
    100% {
      translate: 0 0;
      opacity: 1;
    }
    40% {
      translate: 0 calc(var(--bb-distance) * -0.75);
      opacity: 0.45;
    }
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
