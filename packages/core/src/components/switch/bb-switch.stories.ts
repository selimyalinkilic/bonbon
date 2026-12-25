import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;align-items:flex-start;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Switch',
  component: 'bb-switch',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-switch data-testid="notify" checked>Notifications</bb-switch>`,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-switch>Off</bb-switch>
      <bb-switch checked>On</bb-switch>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <bb-switch checked>Lilac</bb-switch>
      <bb-switch checked data-accent="mint">Mint</bb-switch>
      <bb-switch checked data-accent="peach">Peach</bb-switch>
      <bb-switch checked data-accent="sky">Sky</bb-switch>
      <bb-switch checked data-accent="butter">Butter</bb-switch>
      <bb-switch checked data-accent="pink">Pink</bb-switch>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-switch>Default</bb-switch>
      <bb-switch checked>On</bb-switch>
      <bb-switch disabled>Disabled</bb-switch>
      <bb-switch disabled checked>Disabled, on</bb-switch>
      <form style="display:flex;gap:var(--bb-space-4);align-items:center">
        <bb-switch name="news" value="yes" id="news" aria-label="Newsletter"></bb-switch>
        <label for="news">Newsletter (click the label)</label>
        <bb-button type="reset" variant="ghost">Reset</bb-button>
      </form>
    </div>
  `,
};

/** Switch has one size; the track follows --bb-switch-width and --bb-switch-height. */
export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-switch checked>Default (58 × 32)</bb-switch>
      <bb-switch checked style="--bb-switch-width:72px;--bb-switch-height:40px">Large</bb-switch>
    </div>
  `,
};

/** The thumb widens while held and settles on release; its icon is drawn in. */
export const Motion = {
  render: () => html`
    <div style=${col}>
      <bb-switch @change=${() => undefined}>Press and watch</bb-switch>
    </div>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <div style=${col}>
      <bb-switch>Off</bb-switch>
      <bb-switch checked>On</bb-switch>
      <bb-switch disabled>Disabled</bb-switch>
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
  args: { label: 'Notifications', checked: false, disabled: false, required: false },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-switch
      ?checked=${args['checked'] as boolean}
      ?disabled=${args['disabled'] as boolean}
      ?required=${args['required'] as boolean}
      >${args['label'] as string}</bb-switch
    >
  `,
};
