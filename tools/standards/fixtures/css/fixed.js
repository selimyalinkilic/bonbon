import { css } from 'lit';

const gap = '4px';

export const styles = css`
  :host {
    display: block;
    padding: ${gap};
    color: red;
    transition-behavior: allow-discrete;
  }
  ${css`
    a {
      color: inherit;
    }
  `}
`;
