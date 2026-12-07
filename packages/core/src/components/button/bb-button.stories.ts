import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Button',
  component: 'bb-button',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-button data-testid="save">Kaydet</bb-button>`,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-button variant="solid">Kaydet</bb-button>
      <bb-button variant="ghost">Vazgeç</bb-button>
      <bb-button variant="danger">Sil</bb-button>
      <bb-button href="https://example.com">Siteye git</bb-button>
    </div>
  `,
};

/** Matches design/components/Button/preview.html. */
export const Accents = {
  render: () => html`
    <div style="margin:calc(var(--bb-space-5) - 1rem)">
      <p style=${caption}>Vurgu rengi</p>
      <div style=${row}>
        <bb-button data-testid="save">Kaydet</bb-button>
        <bb-button variant="ghost" data-testid="cancel">Vazgeç</bb-button>
        <bb-button disabled>Devre dışı</bb-button>
      </div>
      <p style=${caption}>Diğer vurgular</p>
      <div style=${row}>
        <bb-button data-accent="mint">Nane</bb-button>
        <bb-button data-accent="peach">Şeftali</bb-button>
        <bb-button data-accent="sky">Gökyüzü</bb-button>
        <bb-button data-accent="butter">Tereyağı</bb-button>
        <bb-button data-accent="pink">Pembe</bb-button>
      </div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-button>Varsayılan</bb-button>
      <bb-button disabled>Devre dışı</bb-button>
      <bb-button loading>Kaydediliyor</bb-button>
      <bb-button variant="ghost" loading>Kaydediliyor</bb-button>
      <bb-button pressed="false">Kapalı</bb-button>
      <bb-button pressed>Açık</bb-button>
      <bb-button href="https://example.com" disabled>Bağlantı devre dışı</bb-button>
    </div>
    <div style=${row}>
      <bb-button><span slot="start" aria-hidden="true">+</span>Ekle</bb-button>
      <bb-button>İleri<span slot="end" aria-hidden="true">&rarr;</span></bb-button>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-button size="sm">Küçük</bb-button>
      <bb-button size="md">Orta</bb-button>
      <bb-button size="lg">Büyük</bb-button>
    </div>
  `,
};

/** Basılı tutarak çökmeyi, üzerine gelerek kalkmayı dene; düğmeler aynı hareketi kendi kendine oynatır. */
export const Motion = {
  render: () => {
    const replay = (event: Event): void => {
      const target = (event.currentTarget as HTMLElement).parentElement?.querySelector(
        'bb-button[data-demo]',
      );
      if (!(target instanceof HTMLElement)) return;
      target.setAttribute('data-pressing', '');
      setTimeout(() => target.removeAttribute('data-pressing'), 600);
    };
    return html`
      <div style=${row}>
        <bb-button data-demo>Bas</bb-button>
        <bb-button variant="ghost" @click=${replay}>Yeniden oynat</bb-button>
      </div>
      <p style=${caption}>Yükleniyor</p>
      <div style=${row}>
        <bb-button loading>Kaydediliyor</bb-button>
      </div>
    `;
  },
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    <div style=${row}>
      <bb-button>Kaydet</bb-button>
      <bb-button variant="ghost">Vazgeç</bb-button>
      <bb-button variant="danger">Sil</bb-button>
      <bb-button disabled>Devre dışı</bb-button>
      <bb-button loading>Kaydediliyor</bb-button>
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
    label: 'Kaydet',
    variant: 'solid',
    size: 'md',
    type: 'button',
    href: '',
    loading: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['solid', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['button', 'submit', 'reset'] },
    href: { control: 'text' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-button
      variant=${args['variant'] as string}
      size=${args['size'] as string}
      type=${args['type'] as string}
      href=${(args['href'] as string) || ''}
      ?loading=${args['loading'] as boolean}
      ?disabled=${args['disabled'] as boolean}
      >${args['label'] as string}</bb-button
    >
  `,
};
