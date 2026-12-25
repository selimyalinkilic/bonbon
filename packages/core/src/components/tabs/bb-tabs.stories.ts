import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Tabs',
  component: 'bb-tabs',
  parameters: { layout: 'fullscreen' },
};

const three = () => html`
  <bb-tabs value="profile">
    <bb-tab slot="tab" value="profile">Profile</bb-tab>
    <bb-tab slot="tab" value="billing">Billing</bb-tab>
    <bb-tab slot="tab" value="team">Team</bb-tab>
    <bb-tab-panel value="profile"><p>Edit your profile here.</p></bb-tab-panel>
    <bb-tab-panel value="billing"><p>See your payment methods and invoices.</p></bb-tab-panel>
    <bb-tab-panel value="team"><p>Manage the members of the team.</p></bb-tab-panel>
  </bb-tabs>
`;

export const Default = {
  render: () => html`
    <bb-tabs data-testid="settings" value="profile">
      <bb-tab slot="tab" value="profile">Profile</bb-tab>
      <bb-tab slot="tab" value="billing">Billing</bb-tab>
      <bb-tab slot="tab" value="team">Team</bb-tab>
      <bb-tab-panel value="profile"><p>Edit your profile here.</p></bb-tab-panel>
      <bb-tab-panel value="billing"><p>See your payment methods and invoices.</p></bb-tab-panel>
      <bb-tab-panel value="team"><p>Manage the members of the team.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-tabs orientation="horizontal" value="a">
        <bb-tab slot="tab" value="a">General</bb-tab>
        <bb-tab slot="tab" value="b">Security</bb-tab>
        <bb-tab-panel value="a"><p>Horizontal tabs.</p></bb-tab-panel>
        <bb-tab-panel value="b"><p>Security settings.</p></bb-tab-panel>
      </bb-tabs>
      <bb-tabs orientation="vertical" value="b">
        <bb-tab slot="tab" value="a">General</bb-tab>
        <bb-tab slot="tab" value="b">Security</bb-tab>
        <bb-tab slot="tab" value="c">Notifications</bb-tab>
        <bb-tab-panel value="a"><p>General settings.</p></bb-tab-panel>
        <bb-tab-panel value="b"><p>Vertical tabs.</p></bb-tab-panel>
        <bb-tab-panel value="c"><p>Notification preferences.</p></bb-tab-panel>
      </bb-tabs>
    </div>
  `,
};

/** Manual activation: arrows move focus, Enter or Space selects. */
export const Manual = {
  render: () => html`
    <bb-tabs activation="manual" value="profile">
      <bb-tab slot="tab" value="profile">Profile</bb-tab>
      <bb-tab slot="tab" value="billing">Billing</bb-tab>
      <bb-tab slot="tab" value="team">Team</bb-tab>
      <bb-tab-panel value="profile"
        ><p>Move with the arrow keys, select with Enter.</p></bb-tab-panel
      >
      <bb-tab-panel value="billing"><p>Payment methods.</p></bb-tab-panel>
      <bb-tab-panel value="team"><p>Team members.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <div data-accent="mint">${three()}</div>
      <div data-accent="peach">${three()}</div>
      <div data-accent="sky">${three()}</div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <bb-tabs value="a">
      <bb-tab slot="tab" value="a">Enabled</bb-tab>
      <bb-tab slot="tab" value="b" disabled>Disabled</bb-tab>
      <bb-tab slot="tab" value="c">Enabled</bb-tab>
      <bb-tab-panel value="a"><p>The disabled tab is skipped.</p></bb-tab-panel>
      <bb-tab-panel value="b"><p>Never reached.</p></bb-tab-panel>
      <bb-tab-panel value="c"><p>Third panel.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

/** Tabs have no size of their own; the padding follows --bb-tab-padding-*. */
export const Sizes = {
  render: () => html`
    <bb-tabs value="a" style="--bb-tab-padding-block:13px;--bb-tab-padding-inline:24px">
      <bb-tab slot="tab" value="a">Wide</bb-tab>
      <bb-tab slot="tab" value="b">Tabs</bb-tab>
      <bb-tab-panel value="a"><p>The spacing is set with variables.</p></bb-tab-panel>
      <bb-tab-panel value="b"><p>Second panel.</p></bb-tab-panel>
    </bb-tabs>
  `,
};

/** Move between the tabs: the indicator slides and resizes, the panel fades in. */
export const Motion = {
  render: () => three(),
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    ${three()}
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
  args: { value: 'profile', activation: 'auto', orientation: 'horizontal' },
  argTypes: {
    value: { control: 'inline-radio', options: ['profile', 'billing', 'team'] },
    activation: { control: 'inline-radio', options: ['auto', 'manual'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-tabs
      value=${args['value'] as string}
      activation=${args['activation'] as string}
      orientation=${args['orientation'] as string}
    >
      <bb-tab slot="tab" value="profile">Profile</bb-tab>
      <bb-tab slot="tab" value="billing">Billing</bb-tab>
      <bb-tab slot="tab" value="team">Team</bb-tab>
      <bb-tab-panel value="profile"><p>Profile details.</p></bb-tab-panel>
      <bb-tab-panel value="billing"><p>Billing details.</p></bb-tab-panel>
      <bb-tab-panel value="team"><p>Team details.</p></bb-tab-panel>
    </bb-tabs>
  `,
};
