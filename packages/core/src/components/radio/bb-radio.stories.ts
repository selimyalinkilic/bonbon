import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;align-items:flex-start;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Radio',
  component: 'bb-radio-group',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`
    <bb-radio-group data-testid="plan" name="plan" value="pro">
      <span slot="label">Plan</span>
      <bb-radio value="free">Free</bb-radio>
      <bb-radio value="pro">Pro</bb-radio>
      <bb-radio value="team">Team</bb-radio>
    </bb-radio-group>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-radio-group orientation="vertical" value="free">
        <span slot="label">Plan</span>
        <bb-radio value="free">Free</bb-radio>
        <bb-radio value="pro">Pro</bb-radio>
        <bb-radio value="team">Team</bb-radio>
      </bb-radio-group>
      <bb-radio-group orientation="horizontal" value="team">
        <span slot="label">Plan</span>
        <bb-radio value="free">Free</bb-radio>
        <bb-radio value="pro">Pro</bb-radio>
        <bb-radio value="team">Team</bb-radio>
      </bb-radio-group>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <bb-radio-group data-accent="mint" value="free">
        <span slot="label">Plan</span>
        <bb-radio value="free">Free</bb-radio>
        <bb-radio value="pro">Pro</bb-radio>
        <bb-radio value="team">Team</bb-radio>
      </bb-radio-group>
      <bb-radio-group data-accent="peach" value="pro">
        <span slot="label">Plan</span>
        <bb-radio value="free">Free</bb-radio>
        <bb-radio value="pro">Pro</bb-radio>
        <bb-radio value="team">Team</bb-radio>
      </bb-radio-group>
      <bb-radio-group data-accent="sky" value="team">
        <span slot="label">Plan</span>
        <bb-radio value="free">Free</bb-radio>
        <bb-radio value="pro">Pro</bb-radio>
        <bb-radio value="team">Team</bb-radio>
      </bb-radio-group>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-radio-group disabled value="pro">
        <span slot="label">Plan</span>
        <bb-radio value="free">Free</bb-radio>
        <bb-radio value="pro">Pro</bb-radio>
        <bb-radio value="team">Team</bb-radio>
      </bb-radio-group>
      <bb-radio-group required value="a">
        <span slot="label">One option disabled</span>
        <bb-radio value="a">Enabled option</bb-radio>
        <bb-radio value="b" disabled>Disabled option</bb-radio>
      </bb-radio-group>
      <form style="display:flex;gap:var(--bb-space-4);align-items:center">
        <bb-radio-group name="size" value="m" orientation="horizontal">
          <span slot="label">Size</span>
          <bb-radio value="s">S</bb-radio>
          <bb-radio value="m">M</bb-radio>
          <bb-radio value="l">L</bb-radio>
        </bb-radio-group>
        <bb-button type="reset" variant="ghost">Reset</bb-button>
      </form>
    </div>
  `,
};

/** Radio has one size; the control follows --bb-radio-size. */
export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-radio-group value="a" style="--bb-radio-size:34px">
        <span slot="label">Large</span>
        <bb-radio value="a">One</bb-radio>
        <bb-radio value="b">Two</bb-radio>
      </bb-radio-group>
    </div>
  `,
};

/** Use the arrow keys: the dot springs in, the old one shrinks calmly. */
export const Motion = {
  render: () => html`
    <bb-radio-group value="free">
      <span slot="label">Plan</span>
      <bb-radio value="free">Free</bb-radio>
      <bb-radio value="pro">Pro</bb-radio>
      <bb-radio value="team">Team</bb-radio>
    </bb-radio-group>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <div style=${col}>
      <bb-radio-group value="pro">
        <span slot="label">Plan</span>
        <bb-radio value="free">Free</bb-radio>
        <bb-radio value="pro">Pro</bb-radio>
        <bb-radio value="team" disabled>Team</bb-radio>
      </bb-radio-group>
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
  args: { value: 'pro', orientation: 'vertical', disabled: false, required: false },
  argTypes: {
    value: { control: 'inline-radio', options: ['', 'free', 'pro', 'team'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-radio-group
      value=${args['value'] as string}
      orientation=${args['orientation'] as string}
      ?disabled=${args['disabled'] as boolean}
      ?required=${args['required'] as boolean}
    >
      <span slot="label">Plan</span>
      <bb-radio value="free">Free</bb-radio>
      <bb-radio value="pro">Pro</bb-radio>
      <bb-radio value="team">Team</bb-radio>
    </bb-radio-group>
  `,
};
