import { html } from 'lit';

import '../button/index.js';
import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row = 'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);padding:var(--bb-space-6)';

export default {
  title: 'Components/Tooltip',
  component: 'bb-tooltip',
  parameters: { layout: 'fullscreen' },
};

const trigger = (label: string, content: string, extra = '') => html`
  <bb-tooltip content=${content} placement=${extra || 'top'}>
    <bb-button variant="ghost">${label}</bb-button>
  </bb-tooltip>
`;

export const Default = {
  render: () => html`
    <div style=${row}>
      <bb-tooltip data-testid="save-tip" content="Save the changes">
        <bb-button data-testid="save">Save</bb-button>
      </bb-tooltip>
    </div>
  `,
};

/** Twelve placements; near a viewport edge the tooltip flips to the other side. */
export const Variants = {
  render: () => html`
    <div
      style="display:grid;grid-template-columns:repeat(4,max-content);gap:var(--bb-space-5);padding:var(--bb-space-7, 4rem)"
    >
      ${(
        [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
          'left',
          'left-start',
          'left-end',
          'right',
          'right-start',
          'right-end',
        ] as const
      ).map((p) => trigger(p, `Placement: ${p}`, p))}
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <div data-accent="mint">${trigger('Mint', 'Independent of the accent, always readable')}</div>
      <div data-accent="peach">
        ${trigger('Peach', 'Independent of the accent, always readable')}
      </div>
      <div data-accent="sky">${trigger('Sky', 'Independent of the accent, always readable')}</div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-tooltip content="Shown open" open placement="bottom">
        <bb-button variant="ghost">Open</bb-button>
      </bb-tooltip>
      <bb-tooltip content="Never shows" disabled>
        <bb-button variant="ghost">Disabled</bb-button>
      </bb-tooltip>
      <bb-tooltip placement="right" delay="0">
        <bb-button variant="ghost">Rich content</bb-button>
        <span slot="content">Shortcut: <strong>Ctrl + S</strong></span>
      </bb-tooltip>
    </div>
  `,
};

/** The tooltip has no size of its own; padding and width follow the CSS knobs. */
export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-tooltip
        content="Large padding and a narrow column: long text wraps."
        style="--bb-tooltip-padding:var(--bb-space-4);--bb-tooltip-max-inline-size:12rem"
      >
        <bb-button variant="ghost">Narrow</bb-button>
      </bb-tooltip>
    </div>
  `,
};

/** Hover it or focus it with Tab: the tooltip slides in slightly from its side. */
export const Motion = {
  render: () => html`
    <div style=${row}>${trigger('Hover me', 'Scales open, fades out', 'bottom')}</div>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <bb-tooltip content="Readable in both themes" open placement="bottom">
      <bb-button variant="ghost">${theme === 'light' ? 'Light' : 'Dark'} tema</bb-button>
    </bb-tooltip>
    <div style="block-size:5rem"></div>
  </div>
`;

/** Light and dark side by side, so both themes are compared at a glance. */
export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(14rem, 1fr))">
      ${panel('light')} ${panel('dark')}
    </div>
  `,
};

export const Playground = {
  args: { content: 'A small tooltip', placement: 'top', delay: 300, disabled: false },
  argTypes: {
    content: { control: 'text' },
    placement: {
      control: 'select',
      options: [
        'top',
        'right',
        'bottom',
        'left',
        'top-start',
        'top-end',
        'bottom-start',
        'bottom-end',
      ],
    },
    delay: { control: 'number' },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <div style=${row}>
      <bb-tooltip
        content=${args['content'] as string}
        placement=${args['placement'] as string}
        delay=${args['delay'] as number}
        ?disabled=${args['disabled'] as boolean}
      >
        <bb-button variant="ghost">Hover me</bb-button>
      </bb-tooltip>
    </div>
  `,
};
