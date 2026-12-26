import { html } from 'lit';

import './index.js';
import '../input/index.js';
import '../checkbox/index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Field group',
  component: 'bb-field-group',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-field-group data-testid="it" columns="2" label="Delivery address"
      ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
      ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input
    ></bb-field-group>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-field-group columns="2" framed label="Framed"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input></bb-field-group
      ><bb-field-group columns="4" label="In one row"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input
      ></bb-field-group>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-field-group framed columns="2" data-accent="mint" label="Mint"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input></bb-field-group
      ><bb-field-group framed columns="2" data-accent="peach" label="Peach"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input></bb-field-group
      ><bb-field-group framed columns="2" data-accent="sky" label="Sky"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input
      ></bb-field-group>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-field-group framed label="How may we reach you?" error="Choose at least one way."
        ><bb-checkbox>Email</bb-checkbox><bb-checkbox>Phone</bb-checkbox></bb-field-group
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-field-group columns="1" label="Columns: 1"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input></bb-field-group
      ><bb-field-group columns="2" label="Columns: 2"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input></bb-field-group
      ><bb-field-group columns="3" label="Columns: 3"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input
      ></bb-field-group>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-field-group framed columns="2" error="We do not deliver there." label="Delivery address"
        ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
        ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input
      ></bb-field-group>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-field-group
              framed
              columns="2"
              error="We do not deliver there."
              label="Delivery address"
              ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
              ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input
            ></bb-field-group>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: {
    label: 'Delivery address',
    description: 'Where the parcel goes.',
    error: '',
    columns: 2,
    framed: true,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    columns: { control: 'number' },
    framed: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-field-group
      label=${args['label'] as string}
      description=${args['description'] as string}
      error=${args['error'] as string}
      columns=${args['columns'] as number}
      ?framed=${args['framed'] as boolean}
      ><bb-input label="First name"></bb-input><bb-input label="Last name"></bb-input
      ><bb-input label="City"></bb-input><bb-input label="Postcode"></bb-input
    ></bb-field-group>`,
};
