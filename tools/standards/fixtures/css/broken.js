import { css } from 'lit';

const gap = '4px';

// Deliberately broken: not-yet-baseline property and an invalid property value.
export const styles = css`
  :host {
    display: block;
    padding: ${gap};
    color: notacolor;
    text-wrap-style: pretty;
  }
`;
