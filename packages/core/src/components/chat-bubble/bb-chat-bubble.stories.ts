import { html } from 'lit';

import './index.js';
import '../avatar/index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Chat bubble',
  component: 'bb-chat-bubble',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-chat-bubble data-testid="it" name="Maya" time="09:41"
      ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
      here!</bb-chat-bubble
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-chat-bubble name="Maya" time="09:41"
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
        here!</bb-chat-bubble
      ><bb-chat-bubble name="Maya" time="09:41" side="end" status="Read"
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>I'll be there at
        ten.</bb-chat-bubble
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-chat-bubble data-accent="mint" name="Maya" time="09:41"
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
        here!</bb-chat-bubble
      ><bb-chat-bubble data-accent="peach" name="Maya" time="09:41"
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
        here!</bb-chat-bubble
      ><bb-chat-bubble data-accent="sky" name="Maya" time="09:41"
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
        here!</bb-chat-bubble
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-chat-bubble name="Maya" time="09:41" joined
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>One moment.</bb-chat-bubble
      ><bb-chat-bubble name="Maya" time="09:41" typing
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar></bb-chat-bubble
      ><bb-chat-bubble name="Maya" time="09:41" arriving
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
        here!</bb-chat-bubble
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-chat-bubble name="Maya" time="09:41"
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
        here!</bb-chat-bubble
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-chat-bubble name="Maya" time="09:41" arriving
        ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
        here!</bb-chat-bubble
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
            <bb-chat-bubble name="Maya" time="09:41"
              ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
              here!</bb-chat-bubble
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { side: 'end', typing: false },
  argTypes: {
    side: { control: 'inline-radio', options: ['start', 'end'] },
    typing: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-chat-bubble
      ?typing=${args['typing'] as boolean}
      side=${args['side'] as string}
      name="Maya"
      time="09:41"
      ><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is
      here!</bb-chat-bubble
    >`,
};
