import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Input',
  component: 'bb-input',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () =>
    html`<bb-input
      data-testid="name"
      label="Name"
      placeholder="Your name"
      description="Shown on your account"
    ></bb-input>`,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-input label="Text" placeholder="Write something"></bb-input>
      <bb-input
        type="email"
        label="Email"
        autocomplete="email"
        placeholder="Your email address"
      ></bb-input>
      <bb-input type="password" label="Password" autocomplete="current-password" reveal></bb-input>
      <bb-input type="search" label="Search" clearable value="bonbon"></bb-input>
      <bb-input type="tel" label="Phone" autocomplete="tel"></bb-input>
      <bb-input type="url" label="Address" placeholder="https://"></bb-input>
      <bb-input type="number" label="Quantity" value="3"></bb-input>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-input data-accent="mint" label="Mint" value="Dolu"></bb-input>
      <bb-input data-accent="peach" label="Peach" value="Dolu"></bb-input>
      <bb-input data-accent="sky" label="Sky" value="Dolu"></bb-input>
      <bb-input data-accent="butter" label="Butter" value="Dolu"></bb-input>
      <bb-input data-accent="pink" label="Pink" value="Dolu"></bb-input>
    </div>
  `,
};

export const States = {
  render: () => html`
    <p style=${caption}>States</p>
    <div style=${row}>
      <bb-input data-testid="empty" label="Empty" placeholder="Nothing here yet"></bb-input>
      <bb-input label="Disabled" value="Cannot be changed" disabled></bb-input>
      <bb-input label="Read-only" value="Can only be read" readonly></bb-input>
      <bb-input
        data-testid="required"
        label="Required"
        required
        description="Cannot be empty"
      ></bb-input>
      <bb-input
        data-testid="invalid"
        label="Email"
        type="email"
        value="not an email"
        error="Enter a valid email address"
      ></bb-input>
      <bb-input
        label="Code"
        pattern="[0-9]{4}"
        minlength="4"
        description="4-digit number"
      ></bb-input>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-input size="sm" label="Small" value="sm"></bb-input>
      <bb-input size="md" label="Medium" value="md"></bb-input>
      <bb-input size="lg" label="Large" value="lg"></bb-input>
    </div>
  `,
};

export const Motion = {
  render: () => html`
    <div style=${row}>
      <bb-input label="Focus" placeholder="Click, the field lifts"></bb-input>
      <bb-input label="Error" error="This name is taken"></bb-input>
      <bb-input label="Clear" clearable value="Can be cleared"></bb-input>
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style="display:flex;gap:0">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="flex:1;padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-input label="Name (${theme})" value="Bonbon" clearable></bb-input>
            <bb-input label="Error (${theme})" error="Not valid"></bb-input>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: {
    type: 'text',
    label: 'Name',
    placeholder: 'Your name',
    description: '',
    error: '',
    size: 'md',
    clearable: true,
    reveal: false,
    required: false,
    disabled: false,
    readonly: false,
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
    placeholder: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    clearable: { control: 'boolean' },
    reveal: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-input
      type=${args.type as string}
      label=${args.label as string}
      placeholder=${args.placeholder as string}
      description=${args.description as string}
      error=${args.error as string}
      size=${args.size as string}
      ?clearable=${args.clearable as boolean}
      ?reveal=${args.reveal as boolean}
      ?required=${args.required as boolean}
      ?disabled=${args.disabled as boolean}
      ?readonly=${args.readonly as boolean}
    ></bb-input>
  `,
};
