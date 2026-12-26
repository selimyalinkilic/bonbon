import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

const file = (name: string, size: number) =>
  new File([new Uint8Array(size)], name, { lastModified: 0 });
const papers = [
  file('invoice-march.pdf', 184_000),
  file('photos-of-the-long-summer-holiday-by-the-sea.zip', 2_400_000),
];

export default {
  title: 'Components/File drop',
  component: 'bb-file-drop',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`
    <bb-file-drop
      data-testid="papers"
      label="Papers"
      description="PDF, up to 5 MB each"
      accept=".pdf"
      max-size="5000000"
      multiple
    ></bb-file-drop>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-file-drop label="One file"></bb-file-drop>
      <bb-file-drop label="With files" multiple .files=${papers}></bb-file-drop>
      <bb-file-drop label="Own prompt" accept="image/*">Drop your best photo</bb-file-drop>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-file-drop data-accent="mint" label="Mint"></bb-file-drop>
      <bb-file-drop data-accent="peach" label="Peach"></bb-file-drop>
      <bb-file-drop data-accent="sky" label="Sky"></bb-file-drop>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-file-drop label="Empty"></bb-file-drop>
      <bb-file-drop label="Error" error="The upload failed" .files=${[papers[0]!]}></bb-file-drop>
      <bb-file-drop label="Disabled" disabled .files=${[papers[0]!]}></bb-file-drop>
    </div>
  `,
};

/** The area grows with its box; set the width on the element. */
export const Sizes = {
  render: () => html`
    <bb-file-drop
      label="Full width"
      multiple
      style="inline-size:100%"
      .files=${papers}
    ></bb-file-drop>
  `,
};

/** Drag a file over the area: it fills with the accent and the icon jumps up. */
export const Motion = {
  render: () => html`<bb-file-drop label="Drag a file over me" multiple></bb-file-drop>`,
};

export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-file-drop label="Papers (${theme})" multiple .files=${papers}></bb-file-drop>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: {
    label: 'Papers',
    description: '',
    error: '',
    accept: '',
    maxSize: 0,
    maxFiles: 0,
    multiple: true,
    required: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    accept: { control: 'text' },
    maxSize: { control: 'number' },
    maxFiles: { control: 'number' },
    multiple: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-file-drop
      label=${args['label'] as string}
      description=${args['description'] as string}
      error=${args['error'] as string}
      accept=${args['accept'] as string}
      max-size=${args['maxSize'] as number}
      max-files=${args['maxFiles'] as number}
      ?multiple=${args['multiple'] as boolean}
      ?required=${args['required'] as boolean}
      ?disabled=${args['disabled'] as boolean}
    ></bb-file-drop>
  `,
};
