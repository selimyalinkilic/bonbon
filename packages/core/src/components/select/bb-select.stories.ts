import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const col = 'display:flex;flex-direction:column;gap:var(--bb-space-5);padding:var(--bb-space-5)';

export default {
  title: 'Components/Select',
  component: 'bb-select',
  parameters: { layout: 'fullscreen' },
};

const fruits = () => html`
  <bb-option value="apple">Apple</bb-option>
  <bb-option value="pear">Pear</bb-option>
  <bb-option value="strawberry">Strawberry</bb-option>
  <bb-option value="fig">Fig</bb-option>
  <bb-option value="banana">Banana</bb-option>
`;

export const Default = {
  render: () => html`
    <div style=${col}>
      <bb-select data-testid="fruit" name="fruit" label="Fruit" placeholder="Pick a fruit">
        ${fruits()}
      </bb-select>
    </div>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${col}>
      <bb-select label="Start aligned" placement="bottom-start" placeholder="Choose">
        ${fruits()}
      </bb-select>
      <bb-select label="End aligned" placement="bottom-end" placeholder="Choose">
        ${fruits()}
      </bb-select>
      <bb-select label="Opens upward" placement="top-start" placeholder="Choose">
        ${fruits()}
      </bb-select>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${col}>
      <div data-accent="mint">
        <bb-select label="Mint" value="pear">${fruits()}</bb-select>
      </div>
      <div data-accent="peach">
        <bb-select label="Peach" value="strawberry">${fruits()}</bb-select>
      </div>
      <div data-accent="sky">
        <bb-select label="Sky" value="banana">${fruits()}</bb-select>
      </div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${col}>
      <bb-select label="Selected" value="fig">${fruits()}</bb-select>
      <bb-select label="Required" required placeholder="Pick an option">${fruits()}</bb-select>
      <bb-select label="Disabled" disabled value="apple">${fruits()}</bb-select>
      <bb-select label="With a disabled option" placeholder="Choose">
        <bb-option value="a">Enabled</bb-option>
        <bb-option value="b" disabled>Disabled</bb-option>
        <bb-option value="c">Enabled</bb-option>
      </bb-select>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${col}>
      <bb-select size="sm" label="Small" placeholder="Choose">${fruits()}</bb-select>
      <bb-select size="md" label="Medium" placeholder="Choose">${fruits()}</bb-select>
      <bb-select size="lg" label="Large" placeholder="Choose">${fruits()}</bb-select>
    </div>
  `,
};

/** Open the list: it unfolds from the trigger, the options arrive in turn, the mark is drawn. */
export const Motion = {
  render: () => html`
    <div style=${col}>
      <bb-select label="Motion" value="apple">${fruits()}</bb-select>
    </div>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <bb-select label="Fruit" value="pear">${fruits()}</bb-select>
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
    label: 'Fruit',
    placeholder: 'Pick a fruit',
    size: 'md',
    disabled: false,
    required: false,
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <div style=${col}>
      <bb-select
        label=${args['label'] as string}
        placeholder=${args['placeholder'] as string}
        size=${args['size'] as string}
        ?disabled=${args['disabled'] as boolean}
        ?required=${args['required'] as boolean}
      >
        ${fruits()}
      </bb-select>
    </div>
  `,
};
