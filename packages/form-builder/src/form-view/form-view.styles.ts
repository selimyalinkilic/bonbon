import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    inline-size: 100%;
    min-inline-size: 0;
    max-inline-size: var(--bb-form-view-size, 36rem);
    color: var(--bb-ink);
    font: var(--bb-text-body);
  }
  form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--bb-space-5);
  }
  h2 {
    margin: 0;
    font-size: 1.625rem;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  [part~='submit'] {
    justify-self: start;
  }
`;
