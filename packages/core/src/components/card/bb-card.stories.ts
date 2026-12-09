import { html } from 'lit';

import './index.js';

const row =
  'display:grid;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr));gap:var(--bb-space-5);align-items:start;margin-block-end:var(--bb-space-5)';

const media = html`<div
  slot="media"
  style="block-size:8rem;background:var(--bb-sky)"
  role="img"
  aria-label="Kapak görseli"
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
      <h3 slot="heading">Başlangıç paketi</h3>
      Küçük ekipler için gereken her şey.
      <button slot="footer" type="button">Yönet</button>
    </bb-card>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-card>
        <h3 slot="heading">Statik kart</h3>
        Hover'da kalkmaz, basınca çökmez.
      </bb-card>
      <bb-card interactive href="#kart" data-testid="link-card">
        ${media}
        <span slot="eyebrow">Rehber</span>
        <h3 slot="heading">Etkileşimli kart</h3>
        Tüm kart tek bir bağlantıdır.
        <button slot="footer" type="button">Kaydet</button>
      </bb-card>
      <bb-card elevation="flat">
        <h3 slot="heading">Düz kart</h3>
        Gölgesiz görünüm.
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
            <h3 slot="heading">Boyalı başlık bandı</h3>
            Vurgu rengi başlık bandını doldurur.
          </bb-card>`,
      )}
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-card interactive href="#bir"
        ><h3 slot="heading">Bağlantı kartı</h3>
        Odaklanınca halka çıkar.</bb-card
      >
      <bb-card interactive>
        <a slot="heading" href="#iki">Yuvadaki bağlantı</a>
        Bağlantıyı başlık yuvasına koy.
      </bb-card>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:var(--bb-space-5);max-inline-size:36rem">
      <bb-card style="--bb-card-padding:var(--bb-space-3)"
        ><h3 slot="heading">Sıkı</h3>
        Dar iç boşluk.</bb-card
      >
      <bb-card style="--bb-card-padding:var(--bb-space-6)"
        ><h3 slot="heading">Ferah</h3>
        Geniş iç boşluk.</bb-card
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
            Üzerine gel ve bas.</bb-card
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
              ><h3 slot="heading">Kart</h3>
              Gövde metni.</bb-card
            >
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: { interactive: false, elevation: 'rest', accent: '', heading: 'Kart başlığı' },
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
      Gövde metni.</bb-card
    >`,
};
