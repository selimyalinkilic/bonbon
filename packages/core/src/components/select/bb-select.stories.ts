import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col = 'display:flex;flex-direction:column;gap:var(--bb-space-5);padding:var(--bb-space-5)';

export default {
  title: 'Components/Select',
  component: 'bb-select',
  parameters: { layout: 'fullscreen' },
};

const fruits = () => html`
  <bb-option value="elma">Elma</bb-option>
  <bb-option value="armut">Armut</bb-option>
  <bb-option value="cilek">Çilek</bb-option>
  <bb-option value="incir">İncir</bb-option>
  <bb-option value="muz">Muz</bb-option>
`;

export const Default = {
  render: () => html`
    <div style=${col}>
      <bb-select data-testid="fruit" name="fruit" label="Meyve" placeholder="Bir meyve seç">
        ${fruits()}
      </bb-select>
    </div>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-select label="Başlangıç hizası" placement="bottom-start" placeholder="Seç">
        ${fruits()}
      </bb-select>
      <bb-select label="Bitiş hizası" placement="bottom-end" placeholder="Seç">
        ${fruits()}
      </bb-select>
      <bb-select label="Yukarı açılır" placement="top-start" placeholder="Seç">
        ${fruits()}
      </bb-select>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <div data-accent="mint">
        <bb-select label="Nane" value="armut">${fruits()}</bb-select>
      </div>
      <div data-accent="peach">
        <bb-select label="Şeftali" value="cilek">${fruits()}</bb-select>
      </div>
      <div data-accent="sky">
        <bb-select label="Gökyüzü" value="muz">${fruits()}</bb-select>
      </div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-select label="Seçili" value="incir">${fruits()}</bb-select>
      <bb-select label="Zorunlu" required placeholder="Bir seçenek seç">${fruits()}</bb-select>
      <bb-select label="Devre dışı" disabled value="elma">${fruits()}</bb-select>
      <bb-select label="Kapalı seçenekli" placeholder="Seç">
        <bb-option value="a">Açık</bb-option>
        <bb-option value="b" disabled>Kapalı</bb-option>
        <bb-option value="c">Açık</bb-option>
      </bb-select>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-select size="sm" label="Küçük" placeholder="Seç">${fruits()}</bb-select>
      <bb-select size="md" label="Orta" placeholder="Seç">${fruits()}</bb-select>
      <bb-select size="lg" label="Büyük" placeholder="Seç">${fruits()}</bb-select>
    </div>
  `,
};

/** Listeyi aç: liste tetikleyiciden açılır, seçenekler sırayla gelir, işaret çizilir. */
export const Motion = {
  render: () => html`
    <div style=${col}>
      <bb-select label="Hareket" value="elma">${fruits()}</bb-select>
    </div>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    <bb-select label="Meyve" value="armut">${fruits()}</bb-select>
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
  args: {
    label: 'Meyve',
    placeholder: 'Bir meyve seç',
    size: 'md',
    disabled: false,
    required: false,
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <div style=${col}>
      <bb-select
        label=${args['label'] as string}
        placeholder=${args['placeholder'] as string}
        size=${args['size'] as string}
        ?disabled=${args['disabled'] as boolean}
        ?required=${args['required'] as boolean}
      >
        ${fruits()}
      </bb-select>
    </div>
  `,
};
