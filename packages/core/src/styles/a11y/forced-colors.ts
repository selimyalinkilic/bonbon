import { css } from 'lit';

/**
 * Windows High Contrast / `forced-colors: active`. Only system colors are used; decorative
 * hard shadows become borders, the focus ring is `Highlight`, and checked/selected state is
 * conveyed by a border and an indicator so it does not depend on fill color.
 */
export const forcedColorsStyles = css`
  @media (forced-colors: active) {
    :host {
      color: CanvasText;
      forced-color-adjust: auto;
    }
    * {
      box-shadow: none !important;
      text-shadow: none !important;
    }
    :focus-visible {
      outline: 3px solid Highlight;
      outline-offset: 3px;
    }
    [part~='control'],
    [part~='base'],
    [part~='track'],
    [part~='thumb'] {
      border: 2px solid ButtonText;
    }
    :host([disabled]) [part~='control'],
    :host([disabled]) [part~='base'],
    :host([aria-disabled='true']) [part~='control'],
    :host([disabled]),
    :host([aria-disabled='true']) {
      color: GrayText;
      border-color: GrayText;
    }
    [aria-checked='true'],
    [aria-selected='true'],
    [aria-pressed='true'],
    [data-state='checked'],
    [data-state='selected'],
    [data-state='on'],
    :host([checked]) [part~='control'],
    :host([selected]) [part~='control'] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
      outline: 2px solid ButtonText;
      outline-offset: -4px;
    }
    [aria-current]:not([aria-current='false']) {
      border-block-end: 3px solid Highlight;
    }
    a,
    [role='link'] {
      color: LinkText;
    }
  }
`;
