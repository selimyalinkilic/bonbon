import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:grid;gap:var(--bb-space-5);max-inline-size:28rem;padding:var(--bb-space-4);margin-block-end:var(--bb-space-5)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:center;padding:var(--bb-space-4)';

export default {
  title: 'Components/Progress',
  component: 'bb-progress',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () =>
    html`<div style=${col}>
      <bb-progress data-testid="upload" label="Yükleme" value="40" show-value></bb-progress>
    </div>`,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-progress label="Çubuk" value="65" show-value></bb-progress>
    </div>
    <div style=${row}>
      <bb-progress variant="ring" label="Halka" value="65" show-value></bb-progress>
      <bb-progress variant="ring" label="Halka, belirsiz" indeterminate></bb-progress>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <bb-progress label="Lila" value="70"></bb-progress>
      <bb-progress data-accent="peach" label="Şeftali" value="55"></bb-progress>
      <bb-progress data-accent="sky" label="Gökyüzü" value="40"></bb-progress>
      <bb-progress data-accent="pink" label="Pembe" value="25"></bb-progress>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <p style=${caption}>Sürüyor</p>
      <bb-progress label="Sürüyor" value="30" show-value></bb-progress>
      <p style=${caption}>Belirsiz</p>
      <bb-progress label="Hazırlanıyor" indeterminate></bb-progress>
      <p style=${caption}>Tamamlandı</p>
      <bb-progress label="Tamamlandı" value="100" show-value></bb-progress>
      <p style=${caption}>Etiket yuvası</p>
      <bb-progress value="50" show-value><span slot="label">Kopyalanan dosyalar</span></bb-progress>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-progress label="İnce" value="50" style="--bb-progress-height:8px"></bb-progress>
      <bb-progress label="Kalın" value="50" style="--bb-progress-height:24px"></bb-progress>
    </div>
    <div style=${row}>
      <bb-progress variant="ring" label="Küçük" value="50" style="--bb-progress-size:48px">
      </bb-progress>
      <bb-progress
        variant="ring"
        label="Büyük"
        value="50"
        show-value
        style="--bb-progress-size:96px"
      >
      </bb-progress>
    </div>
  `,
};

/** Doluluk yaylanarak artar; %100'de küçük bir pop oynar. Belirsiz çubukta şeritler kayar. */
export const Motion = {
  render: () => html`
    <div style=${col}>
      <bb-progress
        id="bb-progress-demo"
        label="Deneme"
        value="20"
        show-value
        celebrate
        data-testid="demo"
      ></bb-progress>
      <button
        type="button"
        @click=${(e: Event) => {
          const p = (e.currentTarget as HTMLElement).parentElement?.querySelector('bb-progress');
          if (p) p.value = p.value >= 100 ? 20 : Math.min(100, p.value + 40);
        }}
      >
        İlerlet
      </button>
    </div>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    <div style="display:grid;gap:var(--bb-space-4)">
      <bb-progress label="Sürüyor" value="45" show-value></bb-progress>
      <bb-progress label="Belirsiz" indeterminate></bb-progress>
      <bb-progress label="Tamamlandı" value="100" show-value></bb-progress>
      <bb-progress variant="ring" label="Halka" value="45" show-value></bb-progress>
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
  args: {
    label: 'İlerleme',
    value: 40,
    max: 100,
    indeterminate: false,
    showValue: true,
    variant: 'bar',
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: { type: 'range', min: 0, max: 100 } },
    max: { control: 'number' },
    indeterminate: { control: 'boolean' },
    showValue: { control: 'boolean' },
    variant: { control: 'inline-radio', options: ['bar', 'ring'] },
  },
  render: (args: Record<string, unknown>) => html`
    <div style=${col}>
      <bb-progress
        label=${args['label'] as string}
        value=${args['value'] as number}
        max=${args['max'] as number}
        variant=${args['variant'] as string}
        ?indeterminate=${args['indeterminate'] as boolean}
        ?show-value=${args['showValue'] as boolean}
      ></bb-progress>
    </div>
  `,
};
