import { html } from 'lit';

import './index.js';
import '../button/index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Celebrate',
  component: 'bb-celebrate',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-celebrate data-testid="party" on="click"
      ><bb-button>Place order</bb-button></bb-celebrate
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-celebrate on="click"><bb-button>Near</bb-button></bb-celebrate
      ><bb-celebrate on="click" spread="220"><bb-button>Far</bb-button></bb-celebrate>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-celebrate on="click"><bb-button>All pastels</bb-button></bb-celebrate>
      <bb-celebrate on="click" colors="mint sky"><bb-button>Two pastels</bb-button></bb-celebrate>
      <bb-celebrate on="click" colors="#e63946 #ffb703 #2a9d8f"
        ><bb-button>My colors</bb-button></bb-celebrate
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-celebrate on="manual"><bb-button>Only from script</bb-button></bb-celebrate>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-celebrate on="click" size="sm" count="8" spread="50"
        ><bb-button>A little</bb-button></bb-celebrate
      >
      <bb-celebrate on="click" size="lg" spread="160"><bb-button>A lot</bb-button></bb-celebrate>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-celebrate on="click" speed="0.5"><bb-button>Slow</bb-button></bb-celebrate>
      <bb-celebrate on="click" speed="2"><bb-button>Fast</bb-button></bb-celebrate>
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
            <bb-celebrate on="click"><bb-button>Celebrate</bb-button></bb-celebrate>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { count: 24, spread: 90, colors: '', speed: 1, size: 'md' },
  argTypes: {
    count: { control: 'number' },
    spread: { control: 'number' },
    colors: { control: 'text' },
    speed: { control: 'number' },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-celebrate
      on="click"
      count=${args['count'] as number}
      spread=${args['spread'] as number}
      colors=${args['colors'] as string}
      speed=${args['speed'] as number}
      size=${args['size'] as string}
      ><bb-button>Celebrate</bb-button></bb-celebrate
    >`,
};
