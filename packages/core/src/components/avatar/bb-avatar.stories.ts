import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Avatar',
  component: 'bb-avatar',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-avatar data-testid="ada" name="Ada Lovelace"></bb-avatar>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-avatar name="Ada Lovelace"></bb-avatar><bb-avatar name="Grace Hopper"></bb-avatar
      ><bb-avatar name="Alan Turing"></bb-avatar><bb-avatar name="Katherine Johnson"></bb-avatar
      ><bb-avatar name="Edsger Dijkstra"></bb-avatar><bb-avatar></bb-avatar
      ><bb-avatar-group label="Team" max="3"
        ><bb-avatar name="Ada Lovelace"></bb-avatar><bb-avatar name="Grace Hopper"></bb-avatar
        ><bb-avatar name="Alan Turing"></bb-avatar><bb-avatar name="Katherine Johnson"></bb-avatar
        ><bb-avatar name="Edsger Dijkstra"></bb-avatar
      ></bb-avatar-group>
    </div>`,
};

export const Shapes = {
  render: () =>
    html`<div style=${row}>
      <bb-avatar shape="square" name="Lemon Studio"></bb-avatar
      ><bb-avatar shape="square" name="Lemon Studio" size="lg" status="online"></bb-avatar
      ><bb-avatar-group shape="square" label="Projects" max="2"
        ><bb-avatar name="Lemon Studio"></bb-avatar><bb-avatar name="Blue Boat"></bb-avatar
        ><bb-avatar name="Paper Moon"></bb-avatar
      ></bb-avatar-group>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-avatar name="Ada" data-accent="mint"></bb-avatar
      ><bb-avatar name="Ada" data-accent="peach"></bb-avatar
      ><bb-avatar name="Ada" data-accent="sky"></bb-avatar>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-avatar name="Ada Lovelace" status="online"></bb-avatar
      ><bb-avatar name="Grace Hopper" status="away"></bb-avatar
      ><bb-avatar name="Alan Turing" status="busy"></bb-avatar>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-avatar size="sm" name="Ada Lovelace"></bb-avatar
      ><bb-avatar size="md" name="Ada Lovelace"></bb-avatar
      ><bb-avatar size="lg" name="Ada Lovelace"></bb-avatar>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-avatar-group label="Move the pointer over me"
        ><bb-avatar name="Ada Lovelace"></bb-avatar><bb-avatar name="Grace Hopper"></bb-avatar
        ><bb-avatar name="Alan Turing"></bb-avatar><bb-avatar name="Katherine Johnson"></bb-avatar
        ><bb-avatar name="Edsger Dijkstra"></bb-avatar
      ></bb-avatar-group>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-avatar-group label="Team" max="3"
              ><bb-avatar name="Ada Lovelace"></bb-avatar><bb-avatar name="Grace Hopper"></bb-avatar
              ><bb-avatar name="Alan Turing"></bb-avatar
              ><bb-avatar name="Katherine Johnson"></bb-avatar
              ><bb-avatar name="Edsger Dijkstra"></bb-avatar
            ></bb-avatar-group>
            <bb-avatar name="Ada Lovelace" status="busy"></bb-avatar>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { name: 'Ada Lovelace', src: '', size: 'md', status: '' },
  argTypes: {
    name: { control: 'text' },
    src: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    status: { control: 'inline-radio', options: ['', 'online', 'away', 'busy'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-avatar
      name=${args['name'] as string}
      src=${args['src'] as string}
      size=${args['size'] as string}
      status=${args['status'] as string}
    ></bb-avatar>`,
};
