import { css } from 'lit';

/** Hard-shadow press: `:active` or `[data-pressing]` on the host moves `base` by `--bb-depth`. */
export const press = css`
  [part~='base'] {
    transition:
      translate var(--bb-dur) var(--bb-ease),
      box-shadow var(--bb-dur) var(--bb-ease);
  }
  :host(:active) [part~='base'],
  :host([data-pressing]) [part~='base'] {
    translate: var(--bb-depth) var(--bb-depth);
    box-shadow: var(--bb-shadow-pressed);
    transition-duration: var(--bb-dur-press);
  }
`;
