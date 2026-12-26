import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Footer',
  component: 'bb-footer',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-footer data-testid="it">
      <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
      <bb-footer-group label="Shop"
        ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
      >
      <bb-footer-group label="Help"
        ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
      >
      <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
    </bb-footer>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-footer>
        <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
        <bb-footer-group label="Shop"
          ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
        >
        <bb-footer-group label="Help"
          ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
        >
        <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
      </bb-footer>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <article>
        <bb-footer data-accent="mint">
          <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
          <bb-footer-group label="Shop"
            ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
          >
          <bb-footer-group label="Help"
            ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
          >
          <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
        </bb-footer>
      </article>
      <article>
        <bb-footer data-accent="peach">
          <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
          <bb-footer-group label="Shop"
            ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
          >
          <bb-footer-group label="Help"
            ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
          >
          <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
        </bb-footer>
      </article>
      <article>
        <bb-footer data-accent="sky">
          <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
          <bb-footer-group label="Shop"
            ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
          >
          <bb-footer-group label="Help"
            ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
          >
          <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
        </bb-footer>
      </article>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <article>
        <bb-footer>
          <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
          <bb-footer-group label="Shop"
            ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
          >
          <bb-footer-group label="Help"
            ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
          >
          <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
        </bb-footer>
      </article>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <article>
        <bb-footer>
          <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
          <bb-footer-group label="Shop"
            ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
          >
          <bb-footer-group label="Help"
            ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
          >
          <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
        </bb-footer>
      </article>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <article>
        <bb-footer>
          <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
          <bb-footer-group label="Shop"
            ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
          >
          <bb-footer-group label="Help"
            ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
          >
          <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
        </bb-footer>
      </article>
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
            <article>
              <bb-footer>
                <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
                <bb-footer-group label="Shop"
                  ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
                >
                <bb-footer-group label="Help"
                  ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
                >
                <span slot="legal">2026 Bean &amp; Cup</span
                ><a slot="end" href="#privacy">Privacy</a>
              </bb-footer>
            </article>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { label: 'Shop' },
  argTypes: { label: { control: 'text' } },
  render: (args: Record<string, unknown>) =>
    html`<article>
      <bb-footer>
        <span slot="brand">Bean &amp; Cup. Roasted on Tuesdays.</span>
        <bb-footer-group label=${args['label'] as string}
          ><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group
        >
        <bb-footer-group label="Help"
          ><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group
        >
        <span slot="legal">2026 Bean &amp; Cup</span><a slot="end" href="#privacy">Privacy</a>
      </bb-footer>
    </article>`,
};
