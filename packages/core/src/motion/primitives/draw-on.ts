import { css } from 'lit';

/** Stroke draw-on for SVG paths with `pathLength="1"` (class `draw-on`). */
export const drawOn = css`
  @keyframes bb-draw-on {
    from {
      stroke-dashoffset: 1;
    }
  }
  .draw-on {
    stroke-dasharray: 1;
    stroke-dashoffset: 0;
    animation: bb-draw-on calc(var(--bb-dur) * 0.6) var(--bb-ease-calm) both;
  }
`;
