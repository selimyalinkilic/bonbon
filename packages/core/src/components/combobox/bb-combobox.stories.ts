import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

const countries = html`
  <bb-option value="br">Brazil</bb-option>
  <bb-option value="ca">Canada</bb-option>
  <bb-option value="fr">France</bb-option>
  <bb-option value="is" disabled>Iceland</bb-option>
  <bb-option value="jp">Japan</bb-option>
  <bb-option value="mx">México</bb-option>
  <bb-option value="tr">Türkiye</bb-option>
`;

export default {
  title: 'Components/Combobox',
  component: 'bb-combobox',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`
    <bb-combobox data-testid="country" label="Country" placeholder="Type to search"
      >${countries}</bb-combobox
    >
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-combobox label="With a clear button" value="jp" clearable>${countries}</bb-combobox>
      <bb-combobox label="With helper text" description="mexico finds México too"
        >${countries}</bb-combobox
      >
      <bb-combobox label="Own empty message"
        >${countries}<span slot="empty">We do not ship there yet</span></bb-combobox
      >
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-combobox data-accent="mint" label="Mint" value="br">${countries}</bb-combobox>
      <bb-combobox data-accent="peach" label="Peach" value="fr">${countries}</bb-combobox>
      <bb-combobox data-accent="sky" label="Sky" value="jp">${countries}</bb-combobox>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-combobox label="Empty" placeholder="Type to search">${countries}</bb-combobox>
      <bb-combobox label="Chosen" value="tr">${countries}</bb-combobox>
      <bb-combobox label="Error" value="ca" error="Sold out in Canada">${countries}</bb-combobox>
      <bb-combobox label="Disabled" value="fr" disabled>${countries}</bb-combobox>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-combobox size="sm" label="Small" value="br">${countries}</bb-combobox>
      <bb-combobox size="md" label="Medium" value="ca">${countries}</bb-combobox>
      <bb-combobox size="lg" label="Large" value="fr">${countries}</bb-combobox>
    </div>
  `,
};

/** The list unfolds from the field, the options follow one after another and the arrow flips. */
export const Motion = {
  render: () => html`<bb-combobox label="Open and type">${countries}</bb-combobox>`,
};

export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-combobox label="Country (${theme})" value="jp" clearable>${countries}</bb-combobox>
            <bb-combobox label="Error (${theme})" error="Pick a country">${countries}</bb-combobox>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: {
    label: 'Country',
    description: '',
    error: '',
    placeholder: 'Type to search',
    value: '',
    size: 'md',
    clearable: true,
    required: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'inline-radio', options: ['', 'br', 'ca', 'fr', 'jp', 'mx', 'tr'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    clearable: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-combobox
      label=${args['label'] as string}
      description=${args['description'] as string}
      error=${args['error'] as string}
      placeholder=${args['placeholder'] as string}
      value=${args['value'] as string}
      size=${args['size'] as string}
      ?clearable=${args['clearable'] as boolean}
      ?required=${args['required'] as boolean}
      ?disabled=${args['disabled'] as boolean}
      >${countries}</bb-combobox
    >
  `,
};
