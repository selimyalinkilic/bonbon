import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Tree',
  component: 'bb-tree',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-tree data-testid="files" label="Files" value="card.ts"
      ><bb-tree-item label="src" expanded
        ><bb-tree-item label="components" expanded
          ><bb-tree-item label="button.ts"></bb-tree-item
          ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
      ><bb-tree-item label="tests"><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
      ><bb-tree-item label="README.md"></bb-tree-item
    ></bb-tree>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-tree label="Files"
        ><bb-tree-item label="src" expanded
          ><bb-tree-item label="components" expanded
            ><bb-tree-item label="button.ts"></bb-tree-item
            ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
          ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="tests"
          ><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="README.md"></bb-tree-item
      ></bb-tree>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-tree label="mint" data-accent="mint" value="card.ts"
        ><bb-tree-item label="src" expanded
          ><bb-tree-item label="components" expanded
            ><bb-tree-item label="button.ts"></bb-tree-item
            ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
          ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="tests"
          ><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="README.md"></bb-tree-item></bb-tree
      ><bb-tree label="peach" data-accent="peach" value="card.ts"
        ><bb-tree-item label="src" expanded
          ><bb-tree-item label="components" expanded
            ><bb-tree-item label="button.ts"></bb-tree-item
            ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
          ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="tests"
          ><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="README.md"></bb-tree-item></bb-tree
      ><bb-tree label="sky" data-accent="sky" value="card.ts"
        ><bb-tree-item label="src" expanded
          ><bb-tree-item label="components" expanded
            ><bb-tree-item label="button.ts"></bb-tree-item
            ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
          ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="tests"
          ><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="README.md"></bb-tree-item
      ></bb-tree>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-tree label="States" value="A"
        ><bb-tree-item label="A"></bb-tree-item><bb-tree-item label="Off" disabled></bb-tree-item
      ></bb-tree>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-tree label="Small" style="font-size:13px"
        ><bb-tree-item label="src" expanded
          ><bb-tree-item label="components" expanded
            ><bb-tree-item label="button.ts"></bb-tree-item
            ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
          ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="tests"
          ><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="README.md"></bb-tree-item
      ></bb-tree>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-tree label="Files"
        ><bb-tree-item label="src" expanded
          ><bb-tree-item label="components" expanded
            ><bb-tree-item label="button.ts"></bb-tree-item
            ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
          ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="tests"
          ><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="README.md"></bb-tree-item
      ></bb-tree>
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
            <bb-tree label=${theme} value="card.ts"
              ><bb-tree-item label="src" expanded
                ><bb-tree-item label="components" expanded
                  ><bb-tree-item label="button.ts"></bb-tree-item
                  ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
                ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
              ><bb-tree-item label="tests"
                ><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
              ><bb-tree-item label="README.md"></bb-tree-item
            ></bb-tree>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { value: 'card.ts' },
  argTypes: { value: { control: 'text' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-tree label="Files" value=${args['value'] as string}
      ><bb-tree-item label="src" expanded
        ><bb-tree-item label="components" expanded
          ><bb-tree-item label="button.ts"></bb-tree-item
          ><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item
        ><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item
      ><bb-tree-item label="tests"><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item
      ><bb-tree-item label="README.md"></bb-tree-item
    ></bb-tree>`,
};
