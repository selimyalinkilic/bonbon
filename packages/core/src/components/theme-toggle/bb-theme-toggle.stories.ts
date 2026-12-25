import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;padding:var(--bb-space-4)';

export default {
  title: 'Components/ThemeToggle',
  component: 'bb-theme-toggle',
  parameters: { layout: 'fullscreen' },
};

// Stories use a scoped target so the toggle never changes the Storybook page theme.
const scope = (id: string, body: unknown, theme = 'light') => html`
  <div
    id=${id}
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    ${body}
  </div>
`;

export const Default = {
  render: () =>
    scope(
      'tt-default',
      html`<bb-theme-toggle
        data-testid="theme"
        target="#tt-default"
        storage-key=""
      ></bb-theme-toggle>`,
    ),
};

export const Variants = {
  render: () =>
    scope(
      'tt-variants',
      html`<div style=${row}>
        <bb-theme-toggle target="#tt-variants" storage-key=""></bb-theme-toggle>
        <bb-theme-toggle cycle="three" target="#tt-variants" storage-key=""></bb-theme-toggle>
      </div>`,
    ),
};

export const Accents = {
  render: () =>
    scope(
      'tt-accents',
      html`<div style=${row}>
        <bb-theme-toggle target="#tt-accents" storage-key=""></bb-theme-toggle>
        <bb-theme-toggle data-accent="mint" target="#tt-accents" storage-key=""></bb-theme-toggle>
        <bb-theme-toggle data-accent="peach" target="#tt-accents" storage-key=""></bb-theme-toggle>
        <bb-theme-toggle data-accent="sky" target="#tt-accents" storage-key=""></bb-theme-toggle>
      </div>`,
    ),
};

export const States = {
  render: () =>
    scope(
      'tt-states',
      html`<div style=${row}>
        <bb-theme-toggle mode="light" target="#tt-states" storage-key=""></bb-theme-toggle>
        <bb-theme-toggle mode="dark" target="#tt-states" storage-key=""></bb-theme-toggle>
        <bb-theme-toggle
          mode="system"
          cycle="three"
          target="#tt-states"
          storage-key=""
        ></bb-theme-toggle>
      </div>`,
    ),
};

export const Sizes = {
  render: () =>
    scope(
      'tt-sizes',
      html`<div style=${row}>
        <bb-theme-toggle target="#tt-sizes" storage-key=""></bb-theme-toggle>
        <bb-theme-toggle
          style="--bb-theme-toggle-size:56px"
          target="#tt-sizes"
          storage-key=""
        ></bb-theme-toggle>
      </div>`,
    ),
};

/** The sun and the moon swap places as they turn; `reveal` opens a circle from the button. */
export const Motion = {
  render: () =>
    scope(
      'tt-motion',
      html`<div style=${row}>
        <p style=${caption}>Reveal</p>
        <bb-theme-toggle transition="reveal" target="#tt-motion" storage-key=""></bb-theme-toggle>
        <p style=${caption}>Fade</p>
        <bb-theme-toggle transition="fade" target="#tt-motion" storage-key=""></bb-theme-toggle>
      </div>`,
    ),
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <div style=${row}>
      <bb-theme-toggle mode=${theme} target="#none" storage-key=""></bb-theme-toggle>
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
  args: { mode: 'light', cycle: 'two', transition: 'none' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['light', 'dark', 'system'] },
    cycle: { control: 'inline-radio', options: ['two', 'three'] },
    transition: { control: 'inline-radio', options: ['none', 'fade', 'reveal'] },
  },
  render: (args: Record<string, unknown>) =>
    scope(
      'tt-playground',
      html`<bb-theme-toggle
        mode=${args['mode'] as string}
        cycle=${args['cycle'] as string}
        transition=${args['transition'] as string}
        target="#tt-playground"
        storage-key=""
      ></bb-theme-toggle>`,
    ),
};
