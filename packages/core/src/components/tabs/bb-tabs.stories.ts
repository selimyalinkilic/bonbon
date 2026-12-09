import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Tabs',
  component: 'bb-tabs',
  parameters: { layout: 'fullscreen' },
};

const three = () => html`
  <bb-tabs value="profile">
    <bb-tab slot="tab" value="profile">Profil</bb-tab>
    <bb-tab slot="tab" value="billing">Ödeme</bb-tab>
    <bb-tab slot="tab" value="team">Takım</bb-tab>
    <bb-tab-panel value="profile"><p>Profil bilgilerini buradan düzenle.</p></bb-tab-panel>
    <bb-tab-panel value="billing"><p>Ödeme yöntemlerini ve faturalarını gör.</p></bb-tab-panel>
    <bb-tab-panel value="team"><p>Takım üyelerini yönet.</p></bb-tab-panel>
  </bb-tabs>
`;

export const Default = {
  render: () => html`
    <bb-tabs data-testid="settings" value="profile">
      <bb-tab slot="tab" value="profile">Profil</bb-tab>
      <bb-tab slot="tab" value="billing">Ödeme</bb-tab>
      <bb-tab slot="tab" value="team">Takım</bb-tab>
      <bb-tab-panel value="profile"><p>Profil bilgilerini buradan düzenle.</p></bb-tab-panel>
      <bb-tab-panel value="billing"><p>Ödeme yöntemlerini ve faturalarını gör.</p></bb-tab-panel>
      <bb-tab-panel value="team"><p>Takım üyelerini yönet.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-tabs orientation="horizontal" value="a">
        <bb-tab slot="tab" value="a">Genel</bb-tab>
        <bb-tab slot="tab" value="b">Güvenlik</bb-tab>
        <bb-tab-panel value="a"><p>Yatay sekmeler.</p></bb-tab-panel>
        <bb-tab-panel value="b"><p>Güvenlik ayarları.</p></bb-tab-panel>
      </bb-tabs>
      <bb-tabs orientation="vertical" value="b">
        <bb-tab slot="tab" value="a">Genel</bb-tab>
        <bb-tab slot="tab" value="b">Güvenlik</bb-tab>
        <bb-tab slot="tab" value="c">Bildirimler</bb-tab>
        <bb-tab-panel value="a"><p>Genel ayarlar.</p></bb-tab-panel>
        <bb-tab-panel value="b"><p>Dikey sekmeler.</p></bb-tab-panel>
        <bb-tab-panel value="c"><p>Bildirim tercihleri.</p></bb-tab-panel>
      </bb-tabs>
    </div>
  `,
};

/** Manual activation: arrows move focus, Enter or Space selects. */
export const Manual = {
  render: () => html`
    <bb-tabs activation="manual" value="profile">
      <bb-tab slot="tab" value="profile">Profil</bb-tab>
      <bb-tab slot="tab" value="billing">Ödeme</bb-tab>
      <bb-tab slot="tab" value="team">Takım</bb-tab>
      <bb-tab-panel value="profile"><p>Oklarla gez, Enter ile seç.</p></bb-tab-panel>
      <bb-tab-panel value="billing"><p>Ödeme yöntemleri.</p></bb-tab-panel>
      <bb-tab-panel value="team"><p>Takım üyeleri.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <div data-accent="mint">${three()}</div>
      <div data-accent="peach">${three()}</div>
      <div data-accent="sky">${three()}</div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <bb-tabs value="a">
      <bb-tab slot="tab" value="a">Açık</bb-tab>
      <bb-tab slot="tab" value="b" disabled>Kapalı</bb-tab>
      <bb-tab slot="tab" value="c">Açık</bb-tab>
      <bb-tab-panel value="a"><p>Kapalı sekme atlanır.</p></bb-tab-panel>
      <bb-tab-panel value="b"><p>Buraya ulaşılmaz.</p></bb-tab-panel>
      <bb-tab-panel value="c"><p>Üçüncü panel.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

/** Tabs have no size of their own; the padding follows --bb-tab-padding-*. */
export const Sizes = {
  render: () => html`
    <bb-tabs value="a" style="--bb-tab-padding-block:13px;--bb-tab-padding-inline:24px">
      <bb-tab slot="tab" value="a">Geniş</bb-tab>
      <bb-tab slot="tab" value="b">Sekmeler</bb-tab>
      <bb-tab-panel value="a"><p>Boşluklar değişkenlerle ayarlanır.</p></bb-tab-panel>
      <bb-tab-panel value="b"><p>İkinci panel.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

/** Sekmeler arasında gez: gösterge kayar ve boyutlanır, panel solarak gelir. */
export const Motion = {
  render: () => three(),
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    ${three()}
  </div>
`;

/** Light and dark side by side, so both themes are compared at a glance. */
export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${panel('light')} ${panel('dark')}
    </div>
  `,
};

export const Playground = {
  args: { value: 'profile', activation: 'auto', orientation: 'horizontal' },
  argTypes: {
    value: { control: 'inline-radio', options: ['profile', 'billing', 'team'] },
    activation: { control: 'inline-radio', options: ['auto', 'manual'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-tabs
      value=${args['value'] as string}
      activation=${args['activation'] as string}
      orientation=${args['orientation'] as string}
    >
      <bb-tab slot="tab" value="profile">Profil</bb-tab>
      <bb-tab slot="tab" value="billing">Ödeme</bb-tab>
      <bb-tab slot="tab" value="team">Takım</bb-tab>
      <bb-tab-panel value="profile"><p>Profil bilgileri.</p></bb-tab-panel>
      <bb-tab-panel value="billing"><p>Ödeme bilgileri.</p></bb-tab-panel>
      <bb-tab-panel value="team"><p>Takım bilgileri.</p></bb-tab-panel>
    </bb-tabs>
  `,
};
