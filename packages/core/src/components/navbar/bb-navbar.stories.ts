import { html } from 'lit';

import './index.js';
import '../button/index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Navbar',
  component: 'bb-navbar',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-navbar data-testid="it" label="Shop">
      <a slot="brand" href="#home">Bean &amp; Cup</a>
      <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
      ><a href="#stories">Stories</a>
      <bb-button slot="end" size="sm">Basket</bb-button>
    </bb-navbar>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-navbar label="Shop 1">
        <a slot="brand" href="#home">Bean &amp; Cup</a>
        <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
        ><a href="#stories">Stories</a>
        <bb-button slot="end" size="sm">Basket</bb-button> </bb-navbar
      ><bb-navbar label="Shop 2" floating>
        <a slot="brand" href="#home">Bean &amp; Cup</a>
        <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
        ><a href="#stories">Stories</a>
        <bb-button slot="end" size="sm">Basket</bb-button>
      </bb-navbar>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-navbar data-accent="mint" label="Shop 1">
        <a slot="brand" href="#home">Bean &amp; Cup</a>
        <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
        ><a href="#stories">Stories</a>
        <bb-button slot="end" size="sm">Basket</bb-button> </bb-navbar
      ><bb-navbar data-accent="peach" label="Shop 2">
        <a slot="brand" href="#home">Bean &amp; Cup</a>
        <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
        ><a href="#stories">Stories</a>
        <bb-button slot="end" size="sm">Basket</bb-button> </bb-navbar
      ><bb-navbar data-accent="sky" label="Shop 3">
        <a slot="brand" href="#home">Bean &amp; Cup</a>
        <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
        ><a href="#stories">Stories</a>
        <bb-button slot="end" size="sm">Basket</bb-button>
      </bb-navbar>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <div style="inline-size:22rem;max-inline-size:100%">
        <bb-navbar label="Shop 1" open>
          <a slot="brand" href="#home">Bean &amp; Cup</a>
          <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
          ><a href="#stories">Stories</a>
          <bb-button slot="end" size="sm">Basket</bb-button>
        </bb-navbar>
      </div>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-navbar label="Shop 1">
        <a slot="brand" href="#home">Bean &amp; Cup</a>
        <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
        ><a href="#stories">Stories</a>
        <bb-button slot="end" size="sm">Basket</bb-button>
      </bb-navbar>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-navbar label="Shop 1">
        <a slot="brand" href="#home">Bean &amp; Cup</a>
        <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
        ><a href="#stories">Stories</a>
        <bb-button slot="end" size="sm">Basket</bb-button>
      </bb-navbar>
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
            <bb-navbar label="Shop ${theme}">
              <a slot="brand" href="#home">Bean &amp; Cup</a>
              <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
              ><a href="#stories">Stories</a>
              <bb-button slot="end" size="sm">Basket</bb-button>
            </bb-navbar>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { floating: false },
  argTypes: { floating: { control: 'boolean' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-navbar ?floating=${args['floating'] as boolean} label="Shop">
      <a slot="brand" href="#home">Bean &amp; Cup</a>
      <a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a
      ><a href="#stories">Stories</a>
      <bb-button slot="end" size="sm">Basket</bb-button>
    </bb-navbar>`,
};
