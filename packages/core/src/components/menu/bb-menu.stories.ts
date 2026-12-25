import { html } from 'lit';

import './index.js';
import '../button/index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row = 'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center';

export default {
  title: 'Components/Menu',
  component: 'bb-menu',
  parameters: { layout: 'padded' },
};

const actions = html`
  <bb-menu-item value="rename">Rename</bb-menu-item>
  <bb-menu-item value="copy">Make a copy</bb-menu-item>
  <bb-menu-item value="move" disabled>Move to a folder</bb-menu-item>
  <hr />
  <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item>
`;

const menu = (text: string, placement = 'bottom-start') => html`
  <bb-menu placement=${placement}>
    <bb-button slot="trigger" variant="ghost">${text}</bb-button>
    ${actions}
  </bb-menu>
`;

export const Default = {
  render: () => html`
    <bb-menu data-testid="file-menu">
      <bb-button slot="trigger">File actions</bb-button>
      ${actions}
    </bb-menu>
  `,
};

export const Variants = {
  render: () => html`
    <div style="${row};justify-content:center;padding-block:14rem">
      ${menu('Bottom start')} ${menu('Bottom end', 'bottom-end')} ${menu('Top start', 'top-start')}
      ${menu('Top end', 'top-end')}
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <div data-accent="mint">${menu('Mint')}</div>
      <div data-accent="peach">${menu('Peach')}</div>
      <div data-accent="yellow">${menu('Yellow')}</div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-menu>
        <bb-button slot="trigger">View</bb-button>
        <bb-menu-item type="checkbox" value="grid" checked>Show the grid</bb-menu-item>
        <bb-menu-item type="checkbox" value="rulers">Show the rulers</bb-menu-item>
        <hr />
        <bb-menu-item value="zoom-in">Zoom in<span slot="end">+</span></bb-menu-item>
        <bb-menu-item value="zoom-out" disabled>Zoom out<span slot="end">-</span></bb-menu-item>
      </bb-menu>
      <bb-menu>
        <bb-button slot="trigger" variant="ghost" disabled>Disabled trigger</bb-button>
        ${actions}
      </bb-menu>
    </div>
  `,
};

/** The menu unfolds from the trigger and the items follow one by one; the exit is a short fade. */
export const Motion = {
  render: () => menu('Open and watch'),
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);min-block-size:16rem;background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    ${menu('Open the menu')}
  </div>
`;

export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${panel('light')} ${panel('dark')}
    </div>
  `,
};

export const Playground = {
  args: { trigger: 'Open the menu', placement: 'bottom-start', label: '' },
  argTypes: {
    trigger: { control: 'text' },
    placement: {
      control: 'inline-radio',
      options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'],
    },
    label: { control: 'text' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-menu placement=${args['placement'] as string} label=${args['label'] as string}>
      <bb-button slot="trigger">${args['trigger'] as string}</bb-button>
      ${actions}
    </bb-menu>
  `,
};
