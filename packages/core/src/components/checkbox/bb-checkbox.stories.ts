import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;align-items:flex-start;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Checkbox',
  component: 'bb-checkbox',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-checkbox data-testid="terms">Koşulları okudum</bb-checkbox>`,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox>İşaretsiz</bb-checkbox>
      <bb-checkbox checked>İşaretli</bb-checkbox>
      <bb-checkbox indeterminate>Karışık</bb-checkbox>
      <bb-checkbox checked>
        Haftalık özet
        <span slot="description">Her pazartesi sabahı e-posta ile gelir.</span>
      </bb-checkbox>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox checked>Lila</bb-checkbox>
      <bb-checkbox checked data-accent="mint">Nane</bb-checkbox>
      <bb-checkbox checked data-accent="peach">Şeftali</bb-checkbox>
      <bb-checkbox checked data-accent="sky">Gökyüzü</bb-checkbox>
      <bb-checkbox checked data-accent="butter">Tereyağı</bb-checkbox>
      <bb-checkbox checked data-accent="pink">Pembe</bb-checkbox>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox disabled>Devre dışı</bb-checkbox>
      <bb-checkbox disabled checked>Devre dışı, işaretli</bb-checkbox>
      <form style="display:flex;gap:var(--bb-space-4);align-items:center">
        <bb-checkbox name="terms" id="terms" required aria-label="Zorunlu"></bb-checkbox>
        <label for="terms">Zorunlu (etikete tıkla)</label>
        <bb-button type="submit">Gönder</bb-button>
        <bb-button type="reset" variant="ghost">Sıfırla</bb-button>
      </form>
    </div>
  `,
};

/** Checkbox has one size; the box follows --bb-checkbox-size. */
export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox checked>Varsayılan (26)</bb-checkbox>
      <bb-checkbox checked style="--bb-checkbox-size:34px">Büyük</bb-checkbox>
    </div>
  `,
};

/** Basınca kutu 2px çöker; işaret çizilerek belirir, eksi ortadan açılır. */
export const Motion = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox>Dokun ve izle</bb-checkbox>
      <bb-checkbox indeterminate>Karışık, dokununca işaretlenir</bb-checkbox>
    </div>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    <div style=${col}>
      <bb-checkbox>İşaretsiz</bb-checkbox>
      <bb-checkbox checked>İşaretli</bb-checkbox>
      <bb-checkbox indeterminate>Karışık</bb-checkbox>
      <bb-checkbox disabled>Devre dışı</bb-checkbox>
    </div>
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
  args: { label: 'Koşulları okudum', checked: false, indeterminate: false, disabled: false },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-checkbox
      ?checked=${args['checked'] as boolean}
      ?indeterminate=${args['indeterminate'] as boolean}
      ?disabled=${args['disabled'] as boolean}
      ?required=${args['required'] as boolean}
      >${args['label'] as string}</bb-checkbox
    >
  `,
};
