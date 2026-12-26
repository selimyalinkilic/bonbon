import { css } from 'lit';

export const styles = css`
  :host {
    display: inline-block;
    vertical-align: baseline;
    white-space: nowrap;
  }
  [part~='base'] {
    display: inline-flex;
    gap: var(--bb-space-1);
    font: inherit;
  }
  [part~='key'] {
    display: inline-grid;
    place-items: center;
    min-inline-size: 1.9em;
    padding: 0.15em 0.45em;
    border: var(--bb-line-width, 2px) solid var(--bb-line);
    border-block-end-width: 4px;
    border-radius: var(--bb-radius-sm);
    background: var(--bb-surface);
    color: var(--bb-ink);
    font-family: var(--bb-font-sans);
    font-size: 0.8em;
    font-weight: 600;
    line-height: 1.4;
  }
  [data-wide] {
    text-align: center;
  }
  [data-wide]::after {
    content: attr(data-wide);
    display: block;
    block-size: 0;
    overflow: hidden;
    visibility: hidden;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  @media (forced-colors: active) {
    [part~='key'] {
      border-color: CanvasText;
    }
  }
`;
