import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Kbd',
  component: 'bb-kbd',
  parameters: { layout: 'padded' },
};

export const Default = { render: () => html`<bb-kbd data-testid="search" keys="Mod+K"></bb-kbd>` };

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-kbd keys="Mod+K"></bb-kbd><bb-kbd keys="Shift+Enter"></bb-kbd><bb-kbd keys="Up"></bb-kbd
      ><bb-kbd keys="Space"></bb-kbd><bb-kbd>F5</bb-kbd>
    </div>`,
};

export const Accents = {
  render: () => html`<div style=${row}><bb-kbd data-accent="mint" keys="Esc"></bb-kbd></div>`,
};

export const States = {
  render: () => html`<div style=${row}><bb-kbd keys="Alt+Left"></bb-kbd></div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <span style="font-size:0.8rem">Press <bb-kbd keys="Mod+S"></bb-kbd></span
      ><span style="font-size:1.5rem">Press <bb-kbd keys="Mod+S"></bb-kbd></span>
    </div>`,
};

export const Motion = {
  render: () => html`<div style=${row}><bb-kbd keys="Mod+Z"></bb-kbd></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)">Press <bb-kbd keys="Mod+Shift+K"></bb-kbd> to search</div>`)}
    </div>`,
};

export const Playground = {
  args: { keys: 'Mod+Shift+K' },
  argTypes: { keys: { control: 'text' } },
  render: (args: Record<string, unknown>) => html`<bb-kbd keys=${args['keys'] as string}></bb-kbd>`,
};
