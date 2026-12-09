import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';
const col = 'flex:1 1 20rem;min-inline-size:0';

const items = (name: string) => html`
  <bb-accordion-item open data-testid="${name}-1">
    <span slot="summary">Kargo ne kadar sürer?</span>
    Siparişin 1-3 iş günü içinde kargoya verilir.
  </bb-accordion-item>
  <bb-accordion-item data-testid="${name}-2">
    <span slot="summary">İade edebilir miyim?</span>
    14 gün içinde ücretsiz iade edebilirsin.
  </bb-accordion-item>
  <bb-accordion-item data-testid="${name}-3">
    <span slot="summary">Hediye paketi var mı?</span>
    Evet, sepet adımında seçebilirsin.
  </bb-accordion-item>
`;

export default {
  title: 'Components/Accordion',
  component: 'bb-accordion',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-accordion data-testid="faq">${items('faq')}</bb-accordion>`,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <div style=${col}>
        <bb-accordion>${items('multi')}</bb-accordion>
      </div>
      <div style=${col}>
        <bb-accordion exclusive data-testid="exclusive">${items('excl')}</bb-accordion>
      </div>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-accordion data-accent="mint" style=${col}>${items('mint')}</bb-accordion>
      <bb-accordion data-accent="peach" style=${col}>${items('peach')}</bb-accordion>
    </div>
  `,
};

export const States = {
  render: () => html`
    <bb-accordion>
      <bb-accordion-item open
        ><span slot="summary">Açık</span>Açık bölümün içeriği.</bb-accordion-item
      >
      <bb-accordion-item
        ><span slot="summary">Kapalı</span>Kapalı bölümün içeriği.</bb-accordion-item
      >
      <bb-accordion-item disabled
        ><span slot="summary">Devre dışı</span>Bu bölüm açılmaz.</bb-accordion-item
      >
    </bb-accordion>
  `,
};

export const Sizes = {
  render: () => html`
    <bb-accordion>
      <bb-accordion-item heading-level="2"
        ><span slot="summary">Başlık seviyesi 2</span>Sayfa başlığının hemen altındaki
        bölümler.</bb-accordion-item
      >
      <bb-accordion-item heading-level="4"
        ><span slot="summary">Başlık seviyesi 4</span>Daha derindeki bir bölüm.</bb-accordion-item
      >
    </bb-accordion>
  `,
};

export const Motion = {
  render: () => html`
    <div style=${row}>
      ${['mechanical', 'soft', 'calm'].map(
        (m) => html`<bb-accordion data-motion=${m} style=${col}>${items(m)}</bb-accordion>`,
      )}
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style=${row}>
      <div data-theme="light" style="${col};padding:var(--bb-space-4);background:var(--bb-bg)">
        <bb-accordion>${items('light')}</bb-accordion>
      </div>
      <div data-theme="dark" style="${col};padding:var(--bb-space-4);background:var(--bb-bg)">
        <bb-accordion>${items('dark')}</bb-accordion>
      </div>
    </div>
  `,
};

export const Playground = {
  args: { exclusive: false, level: 3 },
  argTypes: {
    exclusive: { control: 'boolean' },
    level: { control: { type: 'number', min: 2, max: 6 } },
  },
  render: (args: { exclusive: boolean; level: number }) => html`
    <bb-accordion ?exclusive=${args.exclusive}>
      <bb-accordion-item heading-level=${args.level}
        ><span slot="summary">Birinci</span>İlk bölümün içeriği.</bb-accordion-item
      >
      <bb-accordion-item heading-level=${args.level}
        ><span slot="summary">İkinci</span>İkinci bölümün içeriği.</bb-accordion-item
      >
    </bb-accordion>
  `,
};
