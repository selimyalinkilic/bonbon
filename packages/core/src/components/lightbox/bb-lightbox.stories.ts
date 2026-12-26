import { html } from 'lit';

import './index.js';

const row = 'display:flex;flex-wrap:wrap;gap:var(--bb-space-4)';
const small = 'display:block;inline-size:8rem;border-radius:var(--bb-radius-md)';
/** A drawn picture, so that the stories need no files. */
const drawn = (color: string, wide = true) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${wide ? 1200 : 700}" height="800"><rect width="100%" height="100%" fill="${color}"/><circle cx="50%" cy="50%" r="200" fill="white"/></svg>`,
  )}`;
const pictures = [
  { src: drawn('plum'), alt: 'A white circle on violet', caption: 'The first one' },
  { src: drawn('lightgreen', false), alt: 'A white circle on green', caption: '' },
  { src: drawn('khaki'), alt: 'A white circle on yellow', caption: 'The last one' },
];
const links = (list = pictures) =>
  list.map(
    ({ src, alt, caption }) =>
      html`<a href=${src} data-caption=${caption}><img style=${small} src=${src} alt=${alt} /></a>`,
  );

export default {
  title: 'Components/Lightbox',
  component: 'bb-lightbox',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-lightbox data-testid="photos"><div style=${row}>${links()}</div></bb-lightbox>`,
};

export const Variants = {
  render: () => html`<bb-lightbox label="One picture">${links(pictures.slice(0, 1))}</bb-lightbox>`,
};

export const Accents = {
  render: () =>
    html`<bb-lightbox data-accent="mint"><div style=${row}>${links()}</div></bb-lightbox>`,
};

export const States = {
  render: () =>
    html`<bb-lightbox
      ><a href="data:image/png,none"
        ><img
          style=${small}
          src=${pictures[0]!.src}
          alt="A white circle, without a large version" /></a
    ></bb-lightbox>`,
};

export const Sizes = {
  render: () => html`<bb-lightbox><div style=${row}>${links()}</div></bb-lightbox>`,
};

export const Motion = {
  render: () => html`<bb-lightbox><div style=${row}>${links()}</div></bb-lightbox>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-lightbox label=${`Pictures, ${theme}`}
              ><div style=${row}>${links()}</div></bb-lightbox
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { label: 'Pictures', index: 0 },
  argTypes: { label: { control: 'text' }, index: { control: 'number' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-lightbox label=${args['label'] as string} index=${args['index'] as number}
      ><div style=${row}>${links()}</div></bb-lightbox
    >`,
};
