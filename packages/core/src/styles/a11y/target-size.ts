import { css } from 'lit';

/** WCAG 2.5.8 minimum pointer target, CSS px. Override per element with `--bb-hit`. */
export const MIN_TARGET_PX = 24;

/**
 * Hit-area primitive. Add the `bb-hit` class (or `data-hit`) to a small control: an invisible
 * `::after` grows the clickable area to at least `--bb-hit` (default 24px) without changing layout.
 */
export const targetSizeStyles = css`
  .bb-hit,
  [data-hit] {
    position: relative;
  }
  .bb-hit::after,
  [data-hit]::after {
    content: '';
    position: absolute;
    inset-block: min(0px, calc((100% - var(--bb-hit, 24px)) / 2));
    inset-inline: min(0px, calc((100% - var(--bb-hit, 24px)) / 2));
  }
`;
