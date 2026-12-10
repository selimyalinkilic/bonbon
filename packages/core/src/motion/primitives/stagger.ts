import { css } from 'lit';

/** Children of `.stagger` delay by `min(i, max) * --bb-stagger`; `i` is `--bb-i`. */
export const stagger = css`
  .stagger > * {
    --bb-i: 0;
    transition-delay: calc(min(var(--bb-i), var(--bb-stagger-max, 8)) * var(--bb-stagger));
    animation-delay: calc(min(var(--bb-i), var(--bb-stagger-max, 8)) * var(--bb-stagger));
  }
  @supports (order: calc(sibling-index() * 1)) {
    .stagger > * {
      --bb-i: calc(sibling-index() - 1);
    }
  }
`;
