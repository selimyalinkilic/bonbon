import { html } from 'lit';

import './index.js';

const caption =
  'font:var(--bb-text-eyebrow);letter-spacing:.12em;text-transform:uppercase;color:var(--bb-ink-2);margin:0 0 var(--bb-space-3)';
const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Button',
  component: 'bb-button',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-button data-testid="save">Save</bb-button>`,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-button variant="solid">Save</bb-button>
      <bb-button variant="ghost">Cancel</bb-button>
      <bb-button variant="danger">Delete</bb-button>
      <bb-button href="https://example.com">Visit the site</bb-button>
    </div>
  `,
};

/** Matches design/components/Button/preview.html. */
export const Accents = {
  render: () => html`
    <div style="margin:calc(var(--bb-space-5) - 1rem)">
      <p style=${caption}>Accent color</p>
      <div style=${row}>
        <bb-button data-testid="save">Save</bb-button>
        <bb-button variant="ghost" data-testid="cancel">Cancel</bb-button>
        <bb-button disabled>Disabled</bb-button>
      </div>
      <p style=${caption}>Other accents</p>
      <div style=${row}>
        <bb-button data-accent="mint">Mint</bb-button>
        <bb-button data-accent="peach">Peach</bb-button>
        <bb-button data-accent="sky">Sky</bb-button>
        <bb-button data-accent="butter">Butter</bb-button>
        <bb-button data-accent="pink">Pink</bb-button>
      </div>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-button>Default</bb-button>
      <bb-button disabled>Disabled</bb-button>
      <bb-button loading>Saving</bb-button>
      <bb-button variant="ghost" loading>Saving</bb-button>
      <bb-button pressed="false">Off</bb-button>
      <bb-button pressed>On</bb-button>
      <bb-button href="https://example.com" disabled>Disabled link</bb-button>
    </div>
    <div style=${row}>
      <bb-button><span slot="start" aria-hidden="true">+</span>Add</bb-button>
      <bb-button>Next<span slot="end" aria-hidden="true">&rarr;</span></bb-button>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-button size="sm">Small</bb-button>
      <bb-button size="md">Medium</bb-button>
      <bb-button size="lg">Large</bb-button>
    </div>
  `,
};

/** Hold to see it sink, hover to see it lift; Replay plays the same movement. */
export const Motion = {
  render: () => {
    const replay = (event: Event): void => {
      const target = (event.currentTarget as HTMLElement).parentElement?.querySelector(
        'bb-button[data-demo]',
      );
      if (!(target instanceof HTMLElement)) return;
      target.setAttribute('data-pressing', '');
      setTimeout(() => target.removeAttribute('data-pressing'), 600);
    };
    return html`
      <div style=${row}>
        <bb-button data-demo>Press</bb-button>
        <bb-button variant="ghost" @click=${replay}>Replay</bb-button>
      </div>
      <p style=${caption}>Loading</p>
      <div style=${row}>
        <bb-button loading>Saving</bb-button>
      </div>
    `;
  },
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <p style=${caption}>${theme === 'light' ? 'Light' : 'Dark'}</p>
    <div style=${row}>
      <bb-button>Save</bb-button>
      <bb-button variant="ghost">Cancel</bb-button>
      <bb-button variant="danger">Delete</bb-button>
      <bb-button disabled>Disabled</bb-button>
      <bb-button loading>Saving</bb-button>
    </div>
  </div>
`;

/** Light and dark side by side, so both themes are compared at a glance. */
export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${panel('light')} ${panel('dark')}
    </div>
  `,
};

export const Playground = {
  args: {
    label: 'Save',
    variant: 'solid',
    size: 'md',
    type: 'button',
    href: '',
    loading: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['solid', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'inline-radio', options: ['button', 'submit', 'reset'] },
    href: { control: 'text' },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-button
      variant=${args['variant'] as string}
      size=${args['size'] as string}
      type=${args['type'] as string}
      href=${(args['href'] as string) || ''}
      ?loading=${args['loading'] as boolean}
      ?disabled=${args['disabled'] as boolean}
      >${args['label'] as string}</bb-button
    >
  `,
};
