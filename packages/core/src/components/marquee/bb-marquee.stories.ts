import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Marquee',
  component: 'bb-marquee',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-marquee data-testid="band"
      ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
      ><span>Water</span></bb-marquee
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-marquee
        ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
        ><span>Water</span></bb-marquee
      ><bb-marquee reverse
        ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
        ><span>Water</span></bb-marquee
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-marquee data-accent="mint"
        ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
        ><span>Water</span></bb-marquee
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-marquee paused
        ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
        ><span>Water</span></bb-marquee
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-marquee style="--bb-marquee-gap:4rem"
        ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
        ><span>Water</span></bb-marquee
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-marquee speed="120"
        ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
        ><span>Water</span></bb-marquee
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
            <bb-marquee
              ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
              ><span>Water</span></bb-marquee
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { speed: 60, reverse: false, paused: false },
  argTypes: {
    speed: { control: 'number' },
    reverse: { control: 'boolean' },
    paused: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-marquee
      speed=${args['speed'] as number}
      ?reverse=${args['reverse'] as boolean}
      ?paused=${args['paused'] as boolean}
      ><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span
      ><span>Water</span></bb-marquee
    >`,
};
