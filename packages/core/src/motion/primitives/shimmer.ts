import { css } from 'lit';

/** Skeleton gradient sweep (class `shimmer`). Static under reduced motion. */
export const shimmer = css`
  @keyframes bb-shimmer {
    to {
      background-position-x: -200%;
    }
  }
  .shimmer {
    background-image: linear-gradient(
      100deg,
      var(--bb-surface) 30%,
      color-mix(in srgb, var(--bb-surface), var(--bb-ink) 10%) 50%,
      var(--bb-surface) 70%
    );
    background-size: 200% 100%;
    animation: bb-shimmer calc(var(--bb-dur) * 3) linear var(--bb-loop, infinite);
  }
  @media (prefers-reduced-motion: reduce) {
    .shimmer {
      animation: none;
    }
  }
`;
