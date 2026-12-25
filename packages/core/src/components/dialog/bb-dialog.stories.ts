import { html } from 'lit';

import './index.js';
import '../button/index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-3);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Dialog',
  component: 'bb-dialog',
  parameters: { layout: 'fullscreen' },
};

const openById = (id: string) => () =>
  (document.getElementById(id) as HTMLElementTagNameMap['bb-dialog'] | null)?.show();
const closeById = (id: string) => () =>
  (document.getElementById(id) as HTMLElementTagNameMap['bb-dialog'] | null)?.close();

const sample = (id: string, size = 'md', heading = 'Cancel the order') => html`
  <bb-dialog id=${id} data-testid=${id} size=${size}>
    <h2 slot="heading">${heading}</h2>
    <p>This cannot be undone. A canceled order cannot be reopened.</p>
    <bb-button slot="footer" variant="ghost" @click=${closeById(id)}>Cancel</bb-button>
    <bb-button slot="footer" variant="danger" @click=${closeById(id)}>Cancel order</bb-button>
  </bb-dialog>
`;

export const Default = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${openById('dlg-default')}>Open the dialog</bb-button>
    </div>
    ${sample('dlg-default')}
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${openById('dlg-modal')}>Modal</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-non')}>Non-modal</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-sticky')}>Not dismissible</bb-button>
    </div>
    ${sample('dlg-modal')}
    <bb-dialog id="dlg-non" non-modal label="Notice">
      <p>The background stays interactive.</p>
      <bb-button slot="footer" @click=${closeById('dlg-non')}>Close</bb-button>
    </bb-dialog>
    <bb-dialog id="dlg-sticky" non-dismissible label="Required step">
      <p>Escape and backdrop clicks do not close it.</p>
      <bb-button slot="footer" @click=${closeById('dlg-sticky')}>Continue</bb-button>
    </bb-dialog>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-button data-accent="mint" @click=${openById('dlg-mint')}>Mint</bb-button>
      <bb-button data-accent="peach" @click=${openById('dlg-peach')}>Peach</bb-button>
    </div>
    <bb-dialog id="dlg-mint" data-accent="mint" label="Mint dialog">
      <p>The buttons take the accent color.</p>
      <bb-button slot="footer" @click=${closeById('dlg-mint')}>Close</bb-button>
    </bb-dialog>
    <bb-dialog id="dlg-peach" data-accent="peach" label="Peach dialog">
      <p>The buttons take the accent color.</p>
      <bb-button slot="footer" @click=${closeById('dlg-peach')}>Close</bb-button>
    </bb-dialog>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-button @click=${openById('dlg-state')}>Block the close request</bb-button>
    </div>
    <bb-dialog
      id="dlg-state"
      label="Unsaved changes"
      @bb-request-close=${(e: CustomEvent<{ reason: string }>) => {
        if (e.detail.reason !== 'close-button') e.preventDefault();
      }}
    >
      <p>Only the close button closes the dialog.</p>
    </bb-dialog>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-button variant="ghost" @click=${openById('dlg-sm')}>Small</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-md')}>Medium</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-lg')}>Large</bb-button>
      <bb-button variant="ghost" @click=${openById('dlg-full')}>Full screen</bb-button>
    </div>
    ${sample('dlg-sm', 'sm', 'Small')} ${sample('dlg-md', 'md', 'Medium')}
    ${sample('dlg-lg', 'lg', 'Large')} ${sample('dlg-full', 'full', 'Full screen')}
  `,
};

/** The panel springs down and its shadow grows; the exit is shorter and softer. */
export const Motion = {
  render: () => html`
    <div style=${row}><bb-button @click=${openById('dlg-motion')}>Open and watch</bb-button></div>
    ${sample('dlg-motion', 'md', 'Motion')}
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <bb-button @click=${openById(`dlg-${theme}`)}>Open the dialog</bb-button>
    ${sample(`dlg-${theme}`)}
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
  args: { heading: 'Heading', size: 'md', nonModal: false, nonDismissible: false },
  argTypes: {
    heading: { control: 'text' },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'full'] },
    nonModal: { control: 'boolean' },
    nonDismissible: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <div style=${row}><bb-button @click=${openById('dlg-play')}>Open</bb-button></div>
    <bb-dialog
      id="dlg-play"
      size=${args['size'] as string}
      ?non-modal=${args['nonModal'] as boolean}
      ?non-dismissible=${args['nonDismissible'] as boolean}
    >
      <h2 slot="heading">${args['heading'] as string}</h2>
      <p>Sample content.</p>
      <bb-button slot="footer" @click=${closeById('dlg-play')}>Close</bb-button>
    </bb-dialog>
  `,
};
