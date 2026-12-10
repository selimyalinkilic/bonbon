import { css } from 'lit';

/** Entrance scale .6 to 1 (class `pop`); the mechanical curve overshoots on its own. */
export const pop = css`
  @keyframes bb-pop {
    from {
      scale: 0.6;
      opacity: 0;
    }
  }
  .pop {
    animation: bb-pop var(--bb-dur) var(--bb-ease) both;
  }
`;
