import { css, html } from 'lit';

// Deliberately broken: a11y, vendor prefix, unsafe sinks.
export const styles = css`
  a {
    -webkit-appearance: none;
  }
`;

export const template = html`<img src="a.png" />
  <div @click=${() => {}}>go</div>`;

export function run(el) {
  el.innerHTML = '<b>x</b>';
  eval('1');
  return navigator.userAgent;
}
