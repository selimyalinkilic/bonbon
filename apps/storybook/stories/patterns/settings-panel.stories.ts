import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../../../packages/core/src/components/tabs/index.js';
import '../../../../packages/core/src/components/segmented/index.js';
import '../../../../packages/core/src/components/switch/index.js';
import '../../../../packages/core/src/components/select/index.js';
import '../../../../packages/core/src/components/input/index.js';
import '../../../../packages/core/src/components/progress/index.js';
import '../../../../packages/core/src/components/button/index.js';
import '../../../../packages/core/src/components/theme-toggle/index.js';

import {
  card,
  heading,
  inner,
  note,
  page,
  pick,
  row,
  settleAnimations,
  subheading,
} from './shared.js';

const copy = {
  tr: {
    title: 'Ayarlar',
    look: 'Görünüm',
    notify: 'Bildirimler',
    storage: 'Depolama',
    density: 'Yoğunluk',
    compact: 'Sıkı',
    cozy: 'Rahat',
    language: 'Dil',
    turkish: 'Türkçe',
    english: 'İngilizce',
    theme: 'Tema',
    themeNote: 'Tema yalnızca bu panelde değişir.',
    push: 'Anlık bildirimler',
    digest: 'Haftalık özet',
    device: 'Cihaz adı',
    deviceDesc: 'Bildirimlerde görünür',
    used: 'Kullanılan alan',
    clear: 'Önbelleği temizle',
    status: 'Son değişiklik',
    none: 'yok',
  },
  en: {
    title: 'Settings',
    look: 'Appearance',
    notify: 'Notifications',
    storage: 'Storage',
    density: 'Density',
    compact: 'Compact',
    cozy: 'Cozy',
    language: 'Language',
    turkish: 'Turkish',
    english: 'English',
    theme: 'Theme',
    themeNote: 'The theme changes inside this panel only.',
    push: 'Push notifications',
    digest: 'Weekly digest',
    device: 'Device name',
    deviceDesc: 'Shown in notifications',
    used: 'Space used',
    clear: 'Clear the cache',
    status: 'Last change',
    none: 'none',
  },
};

const meta: Meta = {
  title: 'Patterns/Settings panel',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

function panel() {
  const c = pick(copy);
  const report = (event: Event, label: string): void => {
    const host = event.currentTarget as HTMLElement & { value?: string; checked?: boolean };
    const value = typeof host.checked === 'boolean' ? String(host.checked) : (host.value ?? '');
    const scope = host.closest('[data-testid="settings-panel"]');
    const status = scope?.querySelector<HTMLElement>('[data-testid="settings-status"]');
    if (status) status.textContent = `${label}: ${value}`;
  };
  const clearCache = (event: Event): void => {
    const scope = (event.currentTarget as HTMLElement).closest('[data-testid="settings-panel"]');
    const bar = scope?.querySelector<HTMLElement & { value: number }>('bb-progress');
    if (bar) bar.value = 12;
    const status = scope?.querySelector<HTMLElement>('[data-testid="settings-status"]');
    if (status) status.textContent = `${c.storage}: 12`;
  };
  return html`
    <section
      id="pattern-settings"
      data-testid="settings-panel"
      style="${page};background:var(--bb-bg)"
      aria-labelledby="pattern-settings-title"
    >
      <div
        style="display:flex;align-items:center;justify-content:space-between;gap:var(--bb-space-3)"
      >
        <h2 id="pattern-settings-title" style=${heading}>${c.title}</h2>
        <bb-theme-toggle
          data-testid="settings-theme"
          target="#pattern-settings"
          storage-key=""
        ></bb-theme-toggle>
      </div>
      <p style=${note}>${c.themeNote}</p>
      <div style=${card}>
        <bb-tabs data-testid="settings-tabs" value="look">
          <bb-tab slot="tab" value="look">${c.look}</bb-tab>
          <bb-tab slot="tab" value="notify">${c.notify}</bb-tab>
          <bb-tab slot="tab" value="storage">${c.storage}</bb-tab>
          <bb-tab-panel value="look">
            <div style="display:grid;gap:var(--bb-space-4);padding-block-start:var(--bb-space-4)">
              <h3 style=${subheading}>${c.look}</h3>
              <bb-segmented
                data-testid="settings-density"
                name="density"
                value="cozy"
                aria-label=${c.density}
                @change=${(e: Event) => report(e, c.density)}
              >
                <bb-segment value="compact">${c.compact}</bb-segment>
                <bb-segment value="cozy">${c.cozy}</bb-segment>
              </bb-segmented>
              <bb-select
                data-testid="settings-language"
                name="language"
                label=${c.language}
                value="tr"
                @change=${(e: Event) => report(e, c.language)}
              >
                <bb-option value="tr">${c.turkish}</bb-option>
                <bb-option value="en">${c.english}</bb-option>
              </bb-select>
            </div>
          </bb-tab-panel>
          <bb-tab-panel value="notify">
            <div style="display:grid;gap:var(--bb-space-4);padding-block-start:var(--bb-space-4)">
              <h3 style=${subheading}>${c.notify}</h3>
              <bb-switch
                data-testid="settings-push"
                name="push"
                checked
                @change=${(e: Event) => report(e, c.push)}
                >${c.push}</bb-switch
              >
              <bb-switch
                data-testid="settings-digest"
                name="digest"
                @change=${(e: Event) => report(e, c.digest)}
                >${c.digest}</bb-switch
              >
              <bb-input
                data-testid="settings-device"
                name="device"
                label=${c.device}
                description=${c.deviceDesc}
                value="Cihaz 1"
                @change=${(e: Event) => report(e, c.device)}
              ></bb-input>
            </div>
          </bb-tab-panel>
          <bb-tab-panel value="storage">
            <div style="display:grid;gap:var(--bb-space-4);padding-block-start:var(--bb-space-4)">
              <h3 style=${subheading}>${c.storage}</h3>
              <bb-progress
                data-testid="settings-progress"
                label=${c.used}
                value="62"
                show-value
              ></bb-progress>
              <div style=${row}>
                <bb-button data-testid="settings-clear" variant="ghost" @click=${clearCache}
                  >${c.clear}</bb-button
                >
              </div>
            </div>
          </bb-tab-panel>
        </bb-tabs>
        <p style=${note}>
          ${c.status}: <span data-testid="settings-status" role="status">${c.none}</span>
        </p>
      </div>
    </section>
  `;
}

export const Default: Story = {
  render: () => panel(),
};

/** Tabs switch panels, controls report their change and the toggle flips the scoped theme. */
export const Interactions: Story = {
  render: () => panel(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tabs = canvas.getByTestId('settings-tabs') as HTMLElement & { value: string };
    const status = canvas.getByTestId('settings-status');

    await userEvent.click(canvasElement.querySelector('bb-tab[value="notify"]') as HTMLElement);
    await waitFor(() => expect(tabs.value).toBe('notify'));

    await userEvent.click(canvas.getByTestId('settings-digest'));
    await waitFor(() => expect(status.textContent).toContain('true'));

    await userEvent.click(canvasElement.querySelector('bb-tab[value="storage"]') as HTMLElement);
    await waitFor(() => expect(tabs.value).toBe('storage'));
    await userEvent.click(canvas.getByTestId('settings-clear'));
    await waitFor(() => expect(status.textContent).toContain('12'));
    const bar = canvas.getByTestId('settings-progress') as HTMLElement & { value: number };
    expect(bar.value).toBe(12);

    const scope = canvas.getByTestId('settings-panel');
    const before = scope.getAttribute('data-theme');
    await userEvent.click(inner<HTMLButtonElement>(canvas.getByTestId('settings-theme'), 'button'));
    await waitFor(() => expect(scope.getAttribute('data-theme')).not.toBe(before));
    // The theme switch fades colours; let it finish before the automatic axe check runs.
    await settleAnimations();
  },
};
