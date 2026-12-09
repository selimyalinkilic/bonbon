import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Input',
  component: 'bb-input',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () =>
    html`<bb-input
      data-testid="name"
      label="Ad"
      placeholder="Adın"
      description="Hesabında görünecek ad"
    ></bb-input>`,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-input label="Metin" placeholder="Bir şeyler yaz"></bb-input>
      <bb-input
        type="email"
        label="E-posta"
        autocomplete="email"
        placeholder="E-posta adresin"
      ></bb-input>
      <bb-input type="password" label="Parola" autocomplete="current-password" reveal></bb-input>
      <bb-input type="search" label="Ara" clearable value="bonbon"></bb-input>
      <bb-input type="tel" label="Telefon" autocomplete="tel"></bb-input>
      <bb-input type="url" label="Adres" placeholder="https://"></bb-input>
      <bb-input type="number" label="Adet" value="3"></bb-input>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-input data-accent="mint" label="Nane" value="Dolu"></bb-input>
      <bb-input data-accent="peach" label="Şeftali" value="Dolu"></bb-input>
      <bb-input data-accent="sky" label="Gökyüzü" value="Dolu"></bb-input>
      <bb-input data-accent="butter" label="Tereyağı" value="Dolu"></bb-input>
      <bb-input data-accent="pink" label="Pembe" value="Dolu"></bb-input>
    </div>
  `,
};

export const States = {
  render: () => html`
    <p style=${caption}>Durumlar</p>
    <div style=${row}>
      <bb-input data-testid="empty" label="Boş" placeholder="Henüz bir şey yok"></bb-input>
      <bb-input label="Devre dışı" value="Değiştirilemez" disabled></bb-input>
      <bb-input label="Salt okunur" value="Yalnızca okunur" readonly></bb-input>
      <bb-input
        data-testid="required"
        label="Zorunlu"
        required
        description="Boş bırakılamaz"
      ></bb-input>
      <bb-input
        data-testid="invalid"
        label="E-posta"
        type="email"
        value="yanlis"
        error="Geçerli bir e-posta gir"
      ></bb-input>
      <bb-input label="Kod" pattern="[0-9]{4}" minlength="4" description="4 haneli sayı"></bb-input>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-input size="sm" label="Küçük" value="sm"></bb-input>
      <bb-input size="md" label="Orta" value="md"></bb-input>
      <bb-input size="lg" label="Büyük" value="lg"></bb-input>
    </div>
  `,
};

export const Motion = {
  render: () => html`
    <div style=${row}>
      <bb-input label="Odaklan" placeholder="Tıkla, alan kalkar"></bb-input>
      <bb-input label="Hata" error="Bu ad kullanımda"></bb-input>
      <bb-input label="Temizle" clearable value="Silinebilir"></bb-input>
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style="display:flex;gap:0">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="flex:1;padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-input label="Ad (${theme})" value="Bonbon" clearable></bb-input>
            <bb-input label="Hata (${theme})" error="Geçerli değil"></bb-input>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: {
    type: 'text',
    label: 'Ad',
    placeholder: 'Adın',
    description: '',
    error: '',
    size: 'md',
    clearable: true,
    reveal: false,
    required: false,
    disabled: false,
    readonly: false,
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
    placeholder: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    clearable: { control: 'boolean' },
    reveal: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-input
      type=${args.type as string}
      label=${args.label as string}
      placeholder=${args.placeholder as string}
      description=${args.description as string}
      error=${args.error as string}
      size=${args.size as string}
      ?clearable=${args.clearable as boolean}
      ?reveal=${args.reveal as boolean}
      ?required=${args.required as boolean}
      ?disabled=${args.disabled as boolean}
      ?readonly=${args.readonly as boolean}
    ></bb-input>
  `,
};
