import { css } from 'lit';

const link = css`
  ::slotted(a) {
    color: inherit;
    text-decoration-line: underline;
    text-decoration-color: transparent;
    text-underline-offset: 0.25em;
    transition: text-decoration-color calc(var(--bb-dur) * 0.5) var(--bb-ease-exit);
  }
  @media (hover: hover) {
    ::slotted(a:hover) {
      color: var(--bb-ink);
      text-decoration-color: var(--bb-accent);
      text-decoration-thickness: 3px;
    }
  }
`;

export const styles = css`
  :host {
    display: block;
    /* The container below has no width of its own, so a flex row would squeeze it to nothing. */
    inline-size: 100%;
    font: var(--bb-text-body);
    color: var(--bb-ink-2);
  }
  [part~='base'] {
    container-type: inline-size;
    border-block-start: var(--bb-line-width, 2px) solid var(--bb-line);
    background: var(--bb-surface);
  }
  .top {
    display: grid;
    gap: var(--bb-space-6);
    padding: var(--bb-space-6) var(--bb-space-5);
  }
  @container (width >= 44rem) {
    .top {
      grid-template-columns: minmax(12rem, 1fr) 2fr;
    }
  }
  [part~='brand'] {
    max-inline-size: 22rem;
  }
  [part~='groups'] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
    gap: var(--bb-space-5);
  }
  [part~='legal'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--bb-space-2) var(--bb-space-5);
    padding: var(--bb-space-4) var(--bb-space-5);
    border-block-start: var(--bb-line-width, 2px) solid var(--bb-line);
    font-size: 0.875em;
  }
  .end {
    display: flex;
    flex-wrap: wrap;
    gap: var(--bb-space-2) var(--bb-space-4);
  }
  ${link}
`;

export const groupStyles = css`
  :host {
    display: block;
  }
  [part~='base'] {
    display: grid;
    justify-items: start;
    align-content: start;
  }
  [part~='label'] {
    margin-block-end: var(--bb-space-2);
    font: var(--bb-text-label);
    color: var(--bb-ink);
  }
  ::slotted(*) {
    display: inline-flex;
    align-items: center;
    min-block-size: 32px;
    max-inline-size: 100%;
    overflow-wrap: anywhere;
  }
  ${link}
`;
