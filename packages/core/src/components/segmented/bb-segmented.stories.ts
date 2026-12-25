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
    <bb-segmented data-testid="motion" name="motion" value="soft" aria-label="Motion character">
      <bb-segment value="mechanical">Mechanical</bb-segment>
      <bb-segment value="soft">Soft</bb-segment>
      <bb-segment value="calm">Calm</bb-segment>
    </bb-segmented>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-segmented value="b" aria-label="Two options">
        <bb-segment value="a">List</bb-segment>
        <bb-segment value="b">Card</bb-segment>
      </bb-segmented>
      <bb-segmented value="w" aria-label="Five options">
        <bb-segment value="d">Day</bb-segment>
        <bb-segment value="w">Week</bb-segment>
        <bb-segment value="m">Month</bb-segment>
        <bb-segment value="q">Quarter</bb-segment>
        <bb-segment value="y">Year</bb-segment>
      </bb-segmented>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <bb-segmented data-accent="mint" value="a" aria-label="Mint">
        <bb-segment value="a">One</bb-segment>
        <bb-segment value="b">Two</bb-segment>
        <bb-segment value="c">Three</bb-segment>
      </bb-segmented>
      <bb-segmented data-accent="peach" value="b" aria-label="Peach">
        <bb-segment value="a">One</bb-segment>
        <bb-segment value="b">Two</bb-segment>
        <bb-segment value="c">Three</bb-segment>
      </bb-segmented>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-segmented disabled value="b" aria-label="Disabled group">
        <bb-segment value="a">One</bb-segment>
        <bb-segment value="b">Two</bb-segment>
        <bb-segment value="c">Three</bb-segment>
      </bb-segmented>
      <bb-segmented value="a" aria-label="One option disabled">
        <bb-segment value="a">Enabled</bb-segment>
        <bb-segment value="b" disabled>Disabled</bb-segment>
        <bb-segment value="c">Enabled</bb-segment>
      </bb-segmented>
      <form style="display:flex;gap:var(--bb-space-4);align-items:center">
        <bb-segmented name="size" value="m" aria-label="Size">
          <bb-segment value="s">S</bb-segment>
          <bb-segment value="m">M</bb-segment>
          <bb-segment value="l">L</bb-segment>
        </bb-segmented>
        <bb-button type="reset" variant="ghost">Reset</bb-button>
      </form>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-segmented size="sm" value="a" aria-label="Small">
        <bb-segment value="a">One</bb-segment>
        <bb-segment value="b">Two</bb-segment>
      </bb-segmented>
      <bb-segmented size="md" value="a" aria-label="Medium">
        <bb-segment value="a">One</bb-segment>
        <bb-segment value="b">Two</bb-segment>
      </bb-segmented>
      <bb-segmented size="lg" value="a" aria-label="Large">
        <bb-segment value="a">One</bb-segment>
        <bb-segment value="b">Two</bb-segment>
      </bb-segmented>
    </div>
  `,
};

/** Use the arrow keys: the indicator springs across, the labels change color. */
export const Motion = {
  render: () => html`
    <bb-segmented value="mechanical" aria-label="Motion character">
      <bb-segment value="mechanical">Mechanical</bb-segment>
      <bb-segment value="soft">Soft</bb-segment>
      <bb-segment value="calm">Calm</bb-segment>
    </bb-segmented>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <bb-segmented value="soft" aria-label=${theme === 'light' ? 'Light theme' : 'Dark theme'}>
      <bb-segment value="mechanical">Mechanical</bb-segment>
      <bb-segment value="soft">Soft</bb-segment>
      <bb-segment value="calm" disabled>Calm</bb-segment>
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
      aria-label="Motion character"
    >
      <bb-segment value="mechanical">Mechanical</bb-segment>
      <bb-segment value="soft">Soft</bb-segment>
      <bb-segment value="calm">Calm</bb-segment>
    </bb-segmented>
  `,
};
