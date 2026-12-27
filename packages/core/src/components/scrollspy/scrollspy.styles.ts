import { css } from 'lit';

export const styles = css`
  :host {
    /* The links measure their place from here. */
    position: relative;
    display: block;
    font: var(--bb-text-body);
    color: var(--bb-ink-2);
  }
  [part~='base'] {
    display: flex;
    flex-direction: column;
    border-inline-start: var(--bb-line-width, 2px) solid;
    border-inline-start-color: color-mix(in srgb, var(--bb-line) 25%, transparent);
  }
  [part~='bar'] {
    --_top: 0px;
    --_size: 0px;
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: -1px;
    inline-size: 4px;
    block-size: var(--_size);
    border-radius: var(--bb-radius-pill);
    background: var(--bb-line);
    translate: 0 var(--_top);
    transition: translate var(--bb-dur) var(--bb-ease);
  }
  ::slotted(a) {
    display: flex;
    align-items: center;
    min-block-size: 36px;
    /* A reset such as "* { padding: 0 }" on the page would beat a plain rule for slotted content. */
    padding-inline: var(--bb-space-4) var(--bb-space-2) !important;
    overflow-wrap: anywhere;
    color: inherit;
    text-decoration: none;
  }
  ::slotted(a[data-level='2']) {
    padding-inline-start: var(--bb-space-6) !important;
  }
  ::slotted(a[data-level='3']) {
    padding-inline-start: var(--bb-space-7) !important;
  }
  @media (hover: hover) {
    ::slotted(a:hover) {
      color: var(--bb-ink);
      text-decoration: underline 3px var(--bb-accent);
      text-underline-offset: 0.25em;
    }
  }
  ::slotted(a:focus-visible) {
    outline: var(--bb-focus-width, 3px) solid var(--bb-ink);
    outline-offset: -3px;
    border-radius: var(--bb-radius-sm);
  }
  ::slotted(a[aria-current]) {
    color: var(--bb-ink);
    font-weight: 700;
  }
  @media (forced-colors: active) {
    [part~='bar'] {
      background: Highlight;
    }
  }
`;
