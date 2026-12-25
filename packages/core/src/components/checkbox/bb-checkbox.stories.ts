import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col =
  'display:flex;flex-direction:column;align-items:flex-start;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Checkbox',
  component: 'bb-checkbox',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-checkbox data-testid="terms">I have read the terms</bb-checkbox>`,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox>Unchecked</bb-checkbox>
      <bb-checkbox checked>Checked</bb-checkbox>
      <bb-checkbox indeterminate>Indeterminate</bb-checkbox>
      <bb-checkbox checked>
        Weekly summary
        <span slot="description">Arrives by email every Monday morning.</span>
      </bb-checkbox>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox checked>Lilac</bb-checkbox>
      <bb-checkbox checked data-accent="mint">Mint</bb-checkbox>
      <bb-checkbox checked data-accent="peach">Peach</bb-checkbox>
      <bb-checkbox checked data-accent="sky">Sky</bb-checkbox>
      <bb-checkbox checked data-accent="butter">Butter</bb-checkbox>
      <bb-checkbox checked data-accent="pink">Pink</bb-checkbox>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox disabled>Disabled</bb-checkbox>
      <bb-checkbox disabled checked>Disabled, checked</bb-checkbox>
      <form style="display:flex;gap:var(--bb-space-4);align-items:center">
        <bb-checkbox name="terms" id="terms" required aria-label="Required"></bb-checkbox>
        <label for="terms">Required (click the label)</label>
        <bb-button type="submit">Send</bb-button>
        <bb-button type="reset" variant="ghost">Reset</bb-button>
      </form>
    </div>
  `,
};

/** Checkbox has one size; the box follows --bb-checkbox-size. */
export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox checked>Default (26)</bb-checkbox>
      <bb-checkbox checked style="--bb-checkbox-size:34px">Large</bb-checkbox>
    </div>
  `,
};

/** The box sinks 2px on press; the mark is drawn in, the minus opens from the middle. */
export const Motion = {
  render: () => html`
    <div style=${col}>
      <bb-checkbox>Press and watch</bb-checkbox>
      <bb-checkbox indeterminate>Indeterminate, press to check</bb-checkbox>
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
      <bb-checkbox>Unchecked</bb-checkbox>
      <bb-checkbox checked>Checked</bb-checkbox>
      <bb-checkbox indeterminate>Indeterminate</bb-checkbox>
      <bb-checkbox disabled>Disabled</bb-checkbox>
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
  args: { label: 'I have read the terms', checked: false, indeterminate: false, disabled: false },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-checkbox
      ?checked=${args['checked'] as boolean}
      ?indeterminate=${args['indeterminate'] as boolean}
      ?disabled=${args['disabled'] as boolean}
      ?required=${args['required'] as boolean}
      >${args['label'] as string}</bb-checkbox
    >
  `,
};
