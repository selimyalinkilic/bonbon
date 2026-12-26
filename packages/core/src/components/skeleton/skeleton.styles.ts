import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
  }
  :host([shape='circle']) {
    display: inline-block;
    inline-size: 44px;
    aspect-ratio: 1;
    vertical-align: middle;
  }
  :host([shape='block']) {
    block-size: 8rem;
  }
  [part~='base'] {
    display: grid;
    gap: var(--bb-space-2);
    block-size: 100%;
  }
  .bone {
    --_bone: color-mix(in srgb, var(--bb-surface), var(--bb-ink) 14%);
    border-radius: var(--bb-radius-md);
    background: linear-gradient(
        100deg,
        var(--_bone) 35%,
        color-mix(in srgb, var(--_bone), var(--bb-accent) 55%) 50%,
        var(--_bone) 65%
      )
      0 0 / 300% 100%;
    animation: sweep calc(var(--bb-dur) * 4) linear var(--bb-loop, infinite);
  }
  :host([shape='text']) .bone {
    block-size: 0.9em;
    border-radius: var(--bb-radius-sm);
  }
  :host([shape='text']) .bone:last-child:not(:first-child) {
    inline-size: 60%;
  }
  :host([shape='circle']) .bone {
    border-radius: 50%;
  }
  :host([data-offscreen]) .bone {
    animation-play-state: paused;
  }
  @keyframes sweep {
    from {
      background-position-x: 100%;
    }
    to {
      background-position-x: 0%;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .bone {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .bone {
      border: 1px solid CanvasText;
    }
  }
`;
