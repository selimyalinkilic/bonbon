import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;align-items:flex-start;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Segmented',
  component: 'bb-segmented',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`
    <bb-segmented data-testid="motion" name="motion" value="soft" aria-label="Hareket karakteri">
      <bb-segment value="mechanical">Mekanik</bb-segment>
      <bb-segment value="soft">Yumuşak</bb-segment>
      <bb-segment value="calm">Sakin</bb-segment>
    </bb-segmented>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-segmented value="b" aria-label="İki seçenek">
        <bb-segment value="a">Liste</bb-segment>
        <bb-segment value="b">Kart</bb-segment>
      </bb-segmented>
      <bb-segmented value="w" aria-label="Beş seçenek">
        <bb-segment value="d">Gün</bb-segment>
        <bb-segment value="w">Hafta</bb-segment>
        <bb-segment value="m">Ay</bb-segment>
        <bb-segment value="q">Çeyrek</bb-segment>
        <bb-segment value="y">Yıl</bb-segment>
      </bb-segmented>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <bb-segmented data-accent="mint" value="a" aria-label="Nane">
        <bb-segment value="a">Bir</bb-segment>
        <bb-segment value="b">İki</bb-segment>
        <bb-segment value="c">Üç</bb-segment>
      </bb-segmented>
      <bb-segmented data-accent="peach" value="b" aria-label="Şeftali">
        <bb-segment value="a">Bir</bb-segment>
        <bb-segment value="b">İki</bb-segment>
        <bb-segment value="c">Üç</bb-segment>
      </bb-segmented>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-segmented disabled value="b" aria-label="Kapalı grup">
        <bb-segment value="a">Bir</bb-segment>
        <bb-segment value="b">İki</bb-segment>
        <bb-segment value="c">Üç</bb-segment>
      </bb-segmented>
      <bb-segmented value="a" aria-label="Tek seçenek kapalı">
        <bb-segment value="a">Açık</bb-segment>
        <bb-segment value="b" disabled>Kapalı</bb-segment>
        <bb-segment value="c">Açık</bb-segment>
      </bb-segmented>
      <form style="display:flex;gap:var(--bb-space-4);align-items:center">
        <bb-segmented name="size" value="m" aria-label="Boyut">
          <bb-segment value="s">S</bb-segment>
          <bb-segment value="m">M</bb-segment>
          <bb-segment value="l">L</bb-segment>
        </bb-segmented>
        <bb-button type="reset" variant="ghost">Sıfırla</bb-button>
      </form>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-segmented size="sm" value="a" aria-label="Küçük">
        <bb-segment value="a">Bir</bb-segment>
        <bb-segment value="b">İki</bb-segment>
      </bb-segmented>
      <bb-segmented size="md" value="a" aria-label="Orta">
        <bb-segment value="a">Bir</bb-segment>
        <bb-segment value="b">İki</bb-segment>
      </bb-segmented>
      <bb-segmented size="lg" value="a" aria-label="Büyük">
        <bb-segment value="a">Bir</bb-segment>
        <bb-segment value="b">İki</bb-segment>
      </bb-segmented>
    </div>
  `,
};

/** Oklarla gez: gösterge yaylanarak kayar, etiketler renk değiştirir. */
export const Motion = {
  render: () => html`
    <bb-segmented value="mechanical" aria-label="Hareket karakteri">
      <bb-segment value="mechanical">Mekanik</bb-segment>
      <bb-segment value="soft">Yumuşak</bb-segment>
      <bb-segment value="calm">Sakin</bb-segment>
    </bb-segmented>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Açık' : 'Koyu'}</p>
    <bb-segmented value="soft" aria-label=${theme === 'light' ? 'Açık tema' : 'Koyu tema'}>
      <bb-segment value="mechanical">Mekanik</bb-segment>
      <bb-segment value="soft">Yumuşak</bb-segment>
      <bb-segment value="calm" disabled>Sakin</bb-segment>
    </bb-segmented>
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
  args: { value: 'soft', size: 'md', disabled: false, required: false },
  argTypes: {
    value: { control: 'inline-radio', options: ['', 'mechanical', 'soft', 'calm'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-segmented
      value=${args['value'] as string}
      size=${args['size'] as string}
      ?disabled=${args['disabled'] as boolean}
      ?required=${args['required'] as boolean}
      aria-label="Hareket karakteri"
    >
      <bb-segment value="mechanical">Mekanik</bb-segment>
      <bb-segment value="soft">Yumuşak</bb-segment>
      <bb-segment value="calm">Sakin</bb-segment>
    </bb-segmented>
  `,
};
