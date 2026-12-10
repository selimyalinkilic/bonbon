import { css } from 'lit';

/** Hover lift, only on devices that can hover. Include before `press`. */
export const lift = css`
  [part~='base'] {
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  @media (hover: hover) {
    :host(:hover:not(:active, [data-pressing], [disabled])) [part~='base'] {
      translate: -1px -1px;
      box-shadow: var(--bb-shadow-hover);
    }
  }
`;
