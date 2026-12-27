import { html } from 'lit';

import './index.js';

const js = `import { greet } from './greet.js';

// Say hello to everybody.
for (const name of ['Ada', 'Lin']) {
  greet(name, { times: 2 });
}`;
const css = `.card {
  /* The accent of the page */
  padding: 1.5rem;
  background: var(--bb-accent);
}`;
const page = `<!-- A card -->
<bb-card heading="Beans">
  <bb-button variant="ghost">Buy</bb-button>
</bb-card>`;

export default {
  title: 'Components/Code',
  component: 'bb-code',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-code data-testid="it" syntax="js" label="hello.js" .value=${js}></bb-code>`,
};

export const Variants = {
  render: () =>
    html`<div style="display:grid;gap:var(--bb-space-5)">
      <bb-code syntax="html" .value=${page}></bb-code>
      <bb-code syntax="css" lines mark="3-4" label="card.css" .value=${css}></bb-code>
      <bb-code syntax="sh" no-copy value="npm install bonbon-ui --save"></bb-code>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style="display:grid;gap:var(--bb-space-5)">
      ${['mint', 'peach', 'sky'].map(
        (accent) =>
          html`<bb-code
            data-accent=${accent}
            syntax="css"
            label=${accent}
            mark="3"
            .value=${css}
          ></bb-code>`,
      )}
    </div>`,
};

export const States = {
  render: () =>
    html`<bb-code syntax="json" value='{ "name": "bonbon", "open": true, "cups": 12 }'></bb-code>`,
};

export const Sizes = {
  render: () =>
    html`<div style="max-inline-size:18rem;display:grid;gap:var(--bb-space-5)">
      <bb-code syntax="js" label="It scrolls" .value=${js}></bb-code>
      <bb-code syntax="js" label="It wraps" wrap .value=${js}></bb-code>
    </div>`,
};

export const Motion = {
  render: () => html`<bb-code syntax="sh" value="npm install bonbon-ui"></bb-code>`,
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
            <bb-code syntax="js" label="hello.js" lines mark="4" .value=${js}></bb-code>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { syntax: 'js', label: 'hello.js', mark: '', lines: false, wrap: false, noCopy: false },
  argTypes: {
    syntax: { control: 'select', options: ['', 'html', 'css', 'js', 'ts', 'json', 'sh'] },
    label: { control: 'text' },
    mark: { control: 'text' },
    lines: { control: 'boolean' },
    wrap: { control: 'boolean' },
    noCopy: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-code
      syntax=${args['syntax'] as string}
      label=${args['label'] as string}
      mark=${args['mark'] as string}
      ?lines=${args['lines'] as boolean}
      ?wrap=${args['wrap'] as boolean}
      ?no-copy=${args['noCopy'] as boolean}
      .value=${js}
    ></bb-code>`,
};
