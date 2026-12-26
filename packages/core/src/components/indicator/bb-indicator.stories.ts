import { html } from 'lit';

import './index.js';
import '../button/index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Indicator',
  component: 'bb-indicator',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-indicator data-testid="it" count="3" label="3 unread messages"
      ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-indicator count="3" label="3 unread messages"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      ><bb-indicator count="3" label="3 unread messages" dot
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      ><bb-indicator label="120 unread messages" count="120"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-indicator data-accent="mint" count="3" label="3 unread messages"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      ><bb-indicator data-accent="peach" count="3" label="3 unread messages"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      ><bb-indicator data-accent="sky" count="3" label="3 unread messages"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-indicator count="3" label="3 unread messages"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      ><bb-indicator label="3 unread messages" count="0"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-indicator count="3" label="3 unread messages"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-indicator count="3" label="3 unread messages"
        ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
      >
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div
      style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 20rem), 1fr))"
    >
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-indicator count="3" label="3 unread messages"
              ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { dot: false, placement: 'top-end' },
  argTypes: {
    dot: { control: 'boolean' },
    placement: {
      control: 'select',
      options: ['top-end', 'top-start', 'bottom-end', 'bottom-start'],
    },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-indicator
      placement=${args['placement'] as string}
      ?dot=${args['dot'] as boolean}
      count="3"
      label="3 unread messages"
      ><bb-button variant="ghost">Inbox</bb-button></bb-indicator
    >`,
};
