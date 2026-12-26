import { html } from 'lit';

import './index.js';
import '../button/index.js';
import '../sticker/index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Empty state',
  component: 'bb-empty-state',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-empty-state data-testid="it" heading="No recipes yet"
      >Save the ones you like and find them here.<bb-button slot="actions"
        >Add a recipe</bb-button
      ></bb-empty-state
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-empty-state framed heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      ><bb-empty-state framed heading="Nothing found"
        ><bb-sticker slot="picture" shape="burst">0</bb-sticker>Try fewer words.</bb-empty-state
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-empty-state framed data-accent="mint" heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      ><bb-empty-state framed data-accent="peach" heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      ><bb-empty-state framed data-accent="sky" heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-empty-state framed heading="No recipes yet"
        >Save the ones you like and find them here.</bb-empty-state
      ><bb-empty-state framed heading="All done"></bb-empty-state>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-empty-state framed size="sm" heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      ><bb-empty-state framed size="md" heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      ><bb-empty-state framed size="lg" heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-empty-state framed heading="No recipes yet"
        >Save the ones you like and find them here.<bb-button slot="actions"
          >Add a recipe</bb-button
        ></bb-empty-state
      >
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
            <bb-empty-state framed heading="No recipes yet"
              >Save the ones you like and find them here.<bb-button slot="actions"
                >Add a recipe</bb-button
              ></bb-empty-state
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { heading: 'No recipes yet', size: 'md', framed: true },
  argTypes: {
    heading: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    framed: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-empty-state
      heading=${args['heading'] as string}
      size=${args['size'] as string}
      ?framed=${args['framed'] as boolean}
      >Save the ones you like and find them here.<bb-button slot="actions"
        >Add a recipe</bb-button
      ></bb-empty-state
    >`,
};
