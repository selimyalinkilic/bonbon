import { html } from 'lit';

import './index.js';
import '../button/index.js';
import { toast } from './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;align-items:flex-start;gap:var(--bb-space-4);padding:var(--bb-space-4)';
const row = 'display:flex;flex-wrap:wrap;gap:var(--bb-space-3);padding:var(--bb-space-4)';

export default {
  title: 'Components/Toast',
  component: 'bb-toast',
  parameters: { layout: 'fullscreen' },
};

const region = html`<bb-toast-region data-testid="region"></bb-toast-region>`;

export const Default = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${() => toast({ message: 'Değişiklikler kaydedildi.', variant: 'success' })}
        >Bildirim göster</bb-button
      >
    </div>
    ${region}
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-toast variant="info" dismissible duration="0" heading="Bilgi">Yeni sürüm hazır.</bb-toast>
      <bb-toast variant="success" dismissible duration="0">Kaydedildi.</bb-toast>
      <bb-toast variant="warning" dismissible duration="0">Depolama dolmak üzere.</bb-toast>
      <bb-toast variant="error" dismissible duration="0">Bağlantı kurulamadı.</bb-toast>
      <bb-toast variant="neutral" dismissible duration="0">Taslak güncellendi.</bb-toast>
    </div>
  `,
};

/** Toasts take their variant colors; accent has no effect on status colors. */
export const Accents = Variants;

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-toast duration="0" dismissible heading="Kalıcı">Kapatana kadar kalır.</bb-toast>
      <bb-toast duration="0">
        Eylemli bildirim.
        <button slot="action" type="button">Geri al</button>
      </bb-toast>
    </div>
  `,
};

/** The toast has no size; the width follows --bb-toast-width. */
export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-toast duration="0" style="--bb-toast-width:16rem">Dar bildirim</bb-toast>
      <bb-toast duration="0" style="--bb-toast-width:32rem">Geniş bildirim</bb-toast>
    </div>
  `,
};

/** Üst üste göster: en fazla üç tanesi görünür, fazlası sırada bekler. */
export const Motion = {
  render: () => html`
    <div style=${row}>
      <bb-button
        @click=${() => {
          for (const m of ['Birinci', 'İkinci', 'Üçüncü', 'Dördüncü'])
            toast({ message: `${m} bildirim`, duration: 6000 });
        }}
        >Dört bildirim</bb-button
      >
    </div>
    ${region}
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink);display:flex;flex-direction:column;gap:var(--bb-space-3)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    <bb-toast variant="info" duration="0" dismissible heading="Bilgi">Yeni sürüm hazır.</bb-toast>
    <bb-toast variant="success" duration="0">Kaydedildi.</bb-toast>
    <bb-toast variant="warning" duration="0">Depolama dolmak üzere.</bb-toast>
    <bb-toast variant="error" duration="0">Bağlantı kurulamadı.</bb-toast>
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
  args: { message: 'Merhaba!', variant: 'info', duration: 5000, dismissible: true },
  argTypes: {
    message: { control: 'text' },
    variant: { control: 'select', options: ['info', 'success', 'warning', 'error', 'neutral'] },
    duration: { control: 'number' },
    dismissible: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <div style=${row}>
      <bb-button
        @click=${() =>
          toast({
            message: args['message'] as string,
            variant: args['variant'] as 'info',
            duration: args['duration'] as number,
            dismissible: args['dismissible'] as boolean,
          })}
        >Göster</bb-button
      >
    </div>
    ${region}
  `,
};
