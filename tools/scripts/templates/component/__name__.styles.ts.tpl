import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
  }
  [part~='base'] {
    display: inline-flex;
    align-items: center;
    padding: var(--bb-{{name}}-padding, var(--bb-space-2) var(--bb-space-4));
    border: 2px solid var(--bb-line);
    border-radius: calc(var(--bb-radius-md) * var(--bb-radius-scale));
    background: var(--bb-accent);
    color: var(--bb-on-accent);
    box-shadow: var(--bb-shadow-rest);
    font: var(--bb-text-body);
    cursor: pointer;
  }
`;
