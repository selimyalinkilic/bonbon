import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
    inline-size: 18rem;
    max-inline-size: 100%;
    vertical-align: top;
  }
  [part~='combobox'] {
    inline-size: 100%;
  }
`;
