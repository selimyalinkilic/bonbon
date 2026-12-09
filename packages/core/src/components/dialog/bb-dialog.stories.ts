import { html } from 'lit';

import './index.js';
import '../button/index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-3);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Dialog',
  component: 'bb-dialog',
  parameters: { layout: 'fullscreen' },
};

const openById = (id: string) => () =>
  (document.getElementById(id) as HTMLElementTagNameMap['bb-dialog'] | null)?.show();
const closeById = (id: string) => () =>
  (document.getElementById(id) as HTMLElementTagNameMap['bb-dialog'] | null)?.close();

const sample = (id: string, size = 'md', heading = 'Siparişi iptal et') => html`
  <bb-dialog id=${id} data-testid=${id} size=${size}>
    <h2 slot="heading">${heading}</h2>
    <p>Bu işlem geri alınamaz. İptal edilen sipariş yeniden açılmaz.</p>
    <bb-button slot="footer" variant="ghost" @click=${closeById(id)}>Vazgeç</bb-button>
    <bb-button slot="footer" variant="danger" @click=${closeById(id)}>İptal et</bb-button>
  </bb-dialog>
`;

export const Default = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${openById('dlg-default')}>Pencereyi aç</bb-button>
    </div>
    ${sample('dlg-default')}
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${openById('dlg-modal')}>Modal</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-non')}>Modal olmayan</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-sticky')}>Kapatılamaz</bb-button>
    </div>
    ${sample('dlg-modal')}
    <bb-dialog id="dlg-non" non-modal label="Bilgilendirme">
      <p>Arka plan etkileşimli kalır.</p>
      <bb-button slot="footer" @click=${closeById('dlg-non')}>Kapat</bb-button>
    </bb-dialog>
    <bb-dialog id="dlg-sticky" non-dismissible label="Zorunlu adım">
      <p>Escape ve arka plan tıklaması kapatmaz.</p>
      <bb-button slot="footer" @click=${closeById('dlg-sticky')}>Devam et</bb-button>
    </bb-dialog>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-button data-accent="mint" @click=${openById('dlg-mint')}>Nane</bb-button>
      <bb-button data-accent="peach" @click=${openById('dlg-peach')}>Şeftali</bb-button>
    </div>
    <bb-dialog id="dlg-mint" data-accent="mint" label="Nane pencere">
      <p>Vurgu rengi düğmelere yansır.</p>
      <bb-button slot="footer" @click=${closeById('dlg-mint')}>Kapat</bb-button>
    </bb-dialog>
    <bb-dialog id="dlg-peach" data-accent="peach" label="Şeftali pencere">
      <p>Vurgu rengi düğmelere yansır.</p>
      <bb-button slot="footer" @click=${closeById('dlg-peach')}>Kapat</bb-button>
    </bb-dialog>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${openById('dlg-state')}>Kapatma isteğini engelle</bb-button>
    </div>
    <bb-dialog
      id="dlg-state"
      label="Kaydedilmemiş değişiklikler"
      @bb-request-close=${(e: CustomEvent<{ reason: string }>) => {
        if (e.detail.reason !== 'close-button') e.preventDefault();
      }}
    >
      <p>Yalnızca kapat düğmesi pencereyi kapatır.</p>
    </bb-dialog>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-button variant="ghost" @click=${openById('dlg-sm')}>Küçük</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-md')}>Orta</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-lg')}>Büyük</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-full')}>Tam ekran</bb-button>
    </div>
    ${sample('dlg-sm', 'sm', 'Küçük')} ${sample('dlg-md', 'md', 'Orta')}
    ${sample('dlg-lg', 'lg', 'Büyük')} ${sample('dlg-full', 'full', 'Tam ekran')}
  `,
};

/** Panel yaylanarak iner, gölgesi büyür; kapanış daha kısa ve yumuşaktır. */
export const Motion = {
  render: () => html`
    <div style=${row}><bb-button @click=${openById('dlg-motion')}>Aç ve izle</bb-button></div>
    ${sample('dlg-motion', 'md', 'Hareket')}
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    <bb-button @click=${openById(`dlg-${theme}`)}>Pencereyi aç</bb-button>
    ${sample(`dlg-${theme}`)}
  </div>
`;

export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${panel('light')} ${panel('dark')}
    </div>
  `,
};

export const Playground = {
  args: { heading: 'Başlık', size: 'md', nonModal: false, nonDismissible: false },
  argTypes: {
    heading: { control: 'text' },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'full'] },
    nonModal: { control: 'boolean' },
    nonDismissible: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <div style=${row}><bb-button @click=${openById('dlg-play')}>Aç</bb-button></div>
    <bb-dialog
      id="dlg-play"
      size=${args['size'] as string}
      ?non-modal=${args['nonModal'] as boolean}
      ?non-dismissible=${args['nonDismissible'] as boolean}
    >
      <h2 slot="heading">${args['heading'] as string}</h2>
      <p>Örnek içerik.</p>
      <bb-button slot="footer" @click=${closeById('dlg-play')}>Kapat</bb-button>
    </bb-dialog>
  `,
};
