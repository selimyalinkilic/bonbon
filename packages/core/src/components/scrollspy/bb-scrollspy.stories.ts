import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Scrollspy',
  component: 'bb-scrollspy',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
      <bb-scrollspy data-testid="it" label="On this page" offset="40"
        ><a href="#d-beans">Beans</a><a href="#d-water">Water</a
        ><a href="#d-time" data-level="2">Time</a></bb-scrollspy
      >
      <div
        tabindex="0"
        role="group"
        aria-label="Guide"
        data-testid="box"
        style="block-size:14rem;overflow:auto"
      >
        <h3 id="d-beans">Beans</h3>
        <p style="min-block-size:12rem">Grind them fresh.</p>
        <h3 id="d-water">Water</h3>
        <p style="min-block-size:12rem">Just off the boil.</p>
        <h3 id="d-time">Time</h3>
        <p>Four minutes.</p>
      </div>
    </div>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
        <bb-scrollspy label="On this page 1" offset="40"
          ><a href="#v-beans">Beans</a><a href="#v-water">Water</a
          ><a href="#v-time" data-level="2">Time</a></bb-scrollspy
        >
        <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
          <h3 id="v-beans">Beans</h3>
          <p style="min-block-size:12rem">Grind them fresh.</p>
          <h3 id="v-water">Water</h3>
          <p style="min-block-size:12rem">Just off the boil.</p>
          <h3 id="v-time">Time</h3>
          <p>Four minutes.</p>
        </div>
      </div>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
        <bb-scrollspy data-accent="mint" label="On this page 1" offset="40"
          ><a href="#mx-beans">Beans</a><a href="#mx-water">Water</a
          ><a href="#mx-time" data-level="2">Time</a></bb-scrollspy
        >
        <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
          <h3 id="mx-beans">Beans</h3>
          <p style="min-block-size:12rem">Grind them fresh.</p>
          <h3 id="mx-water">Water</h3>
          <p style="min-block-size:12rem">Just off the boil.</p>
          <h3 id="mx-time">Time</h3>
          <p>Four minutes.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
        <bb-scrollspy data-accent="peach" label="On this page 2" offset="40"
          ><a href="#px-beans">Beans</a><a href="#px-water">Water</a
          ><a href="#px-time" data-level="2">Time</a></bb-scrollspy
        >
        <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
          <h3 id="px-beans">Beans</h3>
          <p style="min-block-size:12rem">Grind them fresh.</p>
          <h3 id="px-water">Water</h3>
          <p style="min-block-size:12rem">Just off the boil.</p>
          <h3 id="px-time">Time</h3>
          <p>Four minutes.</p>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
        <bb-scrollspy data-accent="sky" label="On this page 3" offset="40"
          ><a href="#sx-beans">Beans</a><a href="#sx-water">Water</a
          ><a href="#sx-time" data-level="2">Time</a></bb-scrollspy
        >
        <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
          <h3 id="sx-beans">Beans</h3>
          <p style="min-block-size:12rem">Grind them fresh.</p>
          <h3 id="sx-water">Water</h3>
          <p style="min-block-size:12rem">Just off the boil.</p>
          <h3 id="sx-time">Time</h3>
          <p>Four minutes.</p>
        </div>
      </div>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
        <bb-scrollspy label="On this page 1" offset="40"
          ><a href="#s-beans">Beans</a><a href="#s-water">Water</a
          ><a href="#s-time" data-level="2">Time</a></bb-scrollspy
        >
        <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
          <h3 id="s-beans">Beans</h3>
          <p style="min-block-size:12rem">Grind them fresh.</p>
          <h3 id="s-water">Water</h3>
          <p style="min-block-size:12rem">Just off the boil.</p>
          <h3 id="s-time">Time</h3>
          <p>Four minutes.</p>
        </div>
      </div>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
        <bb-scrollspy label="On this page 1" offset="40"
          ><a href="#z-beans">Beans</a><a href="#z-water">Water</a
          ><a href="#z-time" data-level="2">Time</a></bb-scrollspy
        >
        <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
          <h3 id="z-beans">Beans</h3>
          <p style="min-block-size:12rem">Grind them fresh.</p>
          <h3 id="z-water">Water</h3>
          <p style="min-block-size:12rem">Just off the boil.</p>
          <h3 id="z-time">Time</h3>
          <p>Four minutes.</p>
        </div>
      </div>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
        <bb-scrollspy label="On this page 1" offset="40"
          ><a href="#m-beans">Beans</a><a href="#m-water">Water</a
          ><a href="#m-time" data-level="2">Time</a></bb-scrollspy
        >
        <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
          <h3 id="m-beans">Beans</h3>
          <p style="min-block-size:12rem">Grind them fresh.</p>
          <h3 id="m-water">Water</h3>
          <p style="min-block-size:12rem">Just off the boil.</p>
          <h3 id="m-time">Time</h3>
          <p>Four minutes.</p>
        </div>
      </div>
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
            <div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
              <bb-scrollspy label="On this page ${theme}" offset="40"
                ><a href="#${theme}-beans">Beans</a><a href="#${theme}-water">Water</a
                ><a href="#${theme}-time" data-level="2">Time</a></bb-scrollspy
              >
              <div
                tabindex="0"
                role="group"
                aria-label="Guide"
                style="block-size:14rem;overflow:auto"
              >
                <h3 id="${theme}-beans">Beans</h3>
                <p style="min-block-size:12rem">Grind them fresh.</p>
                <h3 id="${theme}-water">Water</h3>
                <p style="min-block-size:12rem">Just off the boil.</p>
                <h3 id="${theme}-time">Time</h3>
                <p>Four minutes.</p>
              </div>
            </div>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { offset: 40 },
  argTypes: { offset: { control: 'number' } },
  render: (args: Record<string, unknown>) =>
    html`<div style="display:grid;grid-template-columns:9rem 1fr;gap:var(--bb-space-5)">
      <bb-scrollspy offset=${args['offset'] as string} label="On this page"
        ><a href="#p-beans">Beans</a><a href="#p-water">Water</a
        ><a href="#p-time" data-level="2">Time</a></bb-scrollspy
      >
      <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
        <h3 id="p-beans">Beans</h3>
        <p style="min-block-size:12rem">Grind them fresh.</p>
        <h3 id="p-water">Water</h3>
        <p style="min-block-size:12rem">Just off the boil.</p>
        <h3 id="p-time">Time</h3>
        <p>Four minutes.</p>
      </div>
    </div>`,
};
