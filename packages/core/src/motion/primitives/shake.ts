import { css } from 'lit';

/** Horizontal shake for invalid input (class `shake`). */
export const shake = css`
  @keyframes bb-shake {
    20% {
      translate: -4px 0;
    }
    40% {
      translate: 4px 0;
    }
    60% {
      translate: -3px 0;
    }
    80% {
      translate: 2px 0;
    }
  }
  .shake {
    animation: bb-shake calc(var(--bb-dur) * 1.2) var(--bb-ease-calm);
  }
`;
