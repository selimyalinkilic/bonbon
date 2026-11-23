import { css } from 'lit';

/** `prefers-contrast: more`. Heavier borders and focus ring, no translucency, opaque text. */
export const prefersContrastStyles = css`
  @media (prefers-contrast: more) {
    :host {
      --bb-line-width: 3px;
      --bb-focus-width: 4px;
      opacity: 1;
    }
    :focus-visible {
      outline-width: 4px;
      outline-offset: 3px;
    }
    [part~='control'],
    [part~='base'],
    [part~='track'] {
      border-width: 3px;
      border-style: solid;
      border-color: currentColor;
    }
    * {
      text-shadow: none;
      opacity: 1;
    }
    :host([disabled]) {
      text-decoration: line-through;
    }
  }
`;
