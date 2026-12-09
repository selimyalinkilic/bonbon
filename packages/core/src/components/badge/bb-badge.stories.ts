import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Badge',
  component: 'bb-badge',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-badge data-testid="status">Yeni</bb-badge>`,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-badge>Öne çıkan</bb-badge>
      <bb-badge variant="neutral">Taslak</bb-badge>
      <bb-badge variant="info">Bilgi: yeni sürüm var</bb-badge>
      <bb-badge variant="success">Başarılı: ödeme alındı</bb-badge>
      <bb-badge variant="warning">Uyarı: stok azalıyor</bb-badge>
      <bb-badge variant="error">Hata: ödeme alınamadı</bb-badge>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-badge accent="lilac">Leylak</bb-badge>
      <bb-badge accent="mint">Nane</bb-badge>
      <bb-badge accent="peach">Şeftali</bb-badge>
      <bb-badge accent="sky">Gökyüzü</bb-badge>
      <bb-badge accent="butter">Tereyağı</bb-badge>
      <bb-badge accent="pink">Pembe</bb-badge>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-badge dot variant="success">Çevrimiçi</bb-badge>
      <bb-badge pulse variant="error">Canlı yayın</bb-badge>
      <bb-badge live data-testid="live">3 yeni ileti</bb-badge>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-badge size="sm">Küçük</bb-badge>
      <bb-badge size="md">Orta</bb-badge>
    </div>
  `,
};

export const Motion = {
  render: () => html`
    <div style=${row}>
      ${['mechanical', 'soft', 'calm'].map(
        (m) => html`<bb-badge pulse data-motion=${m} variant="info">${m}</bb-badge>`,
      )}
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style=${row}>
      ${['light', 'dark'].map(
        (t) =>
          html`<div
            data-theme=${t}
            style="display:flex;gap:var(--bb-space-3);padding:var(--bb-space-4);background:var(--bb-bg)"
          >
            <bb-badge>Öne çıkan</bb-badge>
            <bb-badge variant="neutral">Taslak</bb-badge>
            <bb-badge variant="success" dot>Başarılı</bb-badge>
            <bb-badge variant="error">Hata</bb-badge>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: { variant: 'accent', size: 'md', dot: false, pulse: false, label: 'Yeni' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['accent', 'neutral', 'info', 'success', 'warning', 'error'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    dot: { control: 'boolean' },
    pulse: { control: 'boolean' },
    label: { control: 'text' },
  },
  render: (args: { variant: string; size: string; dot: boolean; pulse: boolean; label: string }) =>
    html`<bb-badge variant=${args.variant} size=${args.size} ?dot=${args.dot} ?pulse=${args.pulse}
      >${args.label}</bb-badge
    >`,
};
