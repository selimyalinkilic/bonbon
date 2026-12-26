import { html } from 'lit';

import './index.js';

const row =
  'display:grid;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr));gap:var(--bb-space-5);align-items:start;margin-block-end:var(--bb-space-5)';

const media = html`<div
  slot="media"
  style="block-size:8rem;background:var(--bb-sky)"
  role="img"
  aria-label="Cover image"
></div>`;

export default {
  title: 'Components/Card',
  component: 'bb-card',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`
    <bb-card data-testid="plan" style="max-inline-size:22rem">
      <span slot="eyebrow">Plan</span>
      <h3 slot="heading">Starter</h3>
      Everything a small team needs.
      <button slot="footer" type="button">Manage</button>
    </bb-card>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-card>
        <h3 slot="heading">Static card</h3>
        Does not lift on hover or sink on press.
      </bb-card>
      <bb-card interactive href="#kart" data-testid="link-card">
        ${media}
        <span slot="eyebrow">Guide</span>
        <h3 slot="heading">Interactive card</h3>
        The whole card is one link.
        <button slot="footer" type="button">Save</button>
      </bb-card>
      <bb-card elevation="flat">
        <h3 slot="heading">Flat card</h3>
        No shadow.
      </bb-card>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      ${['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'].map(
        (a) =>
          html`<bb-card accent=${a}>
            <span slot="eyebrow">${a}</span>
            <h3 slot="heading">Tinted heading band</h3>
            The accent color fills the heading band.
          </bb-card>`,
      )}
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-card interactive href="#one"
        ><h3 slot="heading">Link card</h3>
        Focus shows the ring.</bb-card
      >
      <bb-card interactive>
        <a slot="heading" href="#two">Link in the slot</a>
        Put the link in the heading slot.
      </bb-card>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:var(--bb-space-5);max-inline-size:36rem">
      <bb-card style="--bb-card-padding:var(--bb-space-3)"
        ><h3 slot="heading">Tight</h3>
        Small padding.</bb-card
      >
      <bb-card style="--bb-card-padding:var(--bb-space-6)"
        ><h3 slot="heading">Roomy</h3>
        Large padding.</bb-card
      >
    </div>
  `,
};

export const Motion = {
  render: () => html`
    <div style=${row}>
      ${['mechanical', 'soft', 'calm'].map(
        (m) =>
          html`<bb-card interactive href="#m" data-motion=${m}
            ><h3 slot="heading">${m}</h3>
            Hover and press.</bb-card
          >`,
      )}
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style=${row}>
      ${['light', 'dark'].map(
        (t) =>
          html`<div data-theme=${t} style="padding:var(--bb-space-4);background:var(--bb-bg)">
            <bb-card accent="mint" interactive href="#t"
              ><h3 slot="heading">Card</h3>
              Body text.</bb-card
            >
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: { interactive: false, elevation: 'rest', accent: '', heading: 'Card heading' },
  argTypes: {
    interactive: { control: 'boolean' },
    elevation: { control: 'inline-radio', options: ['rest', 'flat'] },
    accent: { control: 'select', options: ['', 'lilac', 'mint', 'peach', 'sky', 'butter', 'pink'] },
    heading: { control: 'text' },
  },
  render: (args: { interactive: boolean; elevation: string; accent: string; heading: string }) =>
    html`<bb-card
      ?interactive=${args.interactive}
      href=${args.interactive ? '#kart' : ''}
      elevation=${args.elevation}
      accent=${args.accent || undefined}
      style="max-inline-size:22rem"
      ><h3 slot="heading">${args.heading}</h3>
      Body text.</bb-card
    >`,
};
