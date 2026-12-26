import { css } from 'lit';

export const styles = css`
  [part~='fill'] {
    position: absolute;
    inset: 0;
    background: color-mix(in srgb, currentColor 22%, transparent);
    transform: scaleX(var(--_part, 0));
    transform-origin: 0 50%;
    transition: transform var(--bb-dur) var(--bb-ease-exit);
  }
  :host(:dir(rtl)) [part~='fill'] {
    transform-origin: 100% 50%;
  }
  @media (forced-colors: active) {
    [part~='fill'] {
      border-block-end: 4px solid Highlight;
    }
  }
`;
