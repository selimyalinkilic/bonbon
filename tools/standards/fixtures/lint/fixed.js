import { css, html } from 'lit';

export const styles = css`
  a {
    appearance: none;
  }
`;

export const template = html`<img src="a.png" alt="Logo" /><button @click=${() => {}}>go</button>`;

export function run(el) {
  el.textContent = 'x';
  return navigator.language;
}
