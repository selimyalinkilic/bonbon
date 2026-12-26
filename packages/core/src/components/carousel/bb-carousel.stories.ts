import { html } from 'lit';

import './index.js';
import '../card/index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Carousel',
  component: 'bb-carousel',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-carousel data-testid="cards" label="Cards"
      ><bb-card
        ><h3>Slide 1</h3>
        <p>Some words about number 1.</p></bb-card
      ><bb-card
        ><h3>Slide 2</h3>
        <p>Some words about number 2.</p></bb-card
      ><bb-card
        ><h3>Slide 3</h3>
        <p>Some words about number 3.</p></bb-card
      ><bb-card
        ><h3>Slide 4</h3>
        <p>Some words about number 4.</p></bb-card
      ></bb-carousel
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-carousel label="Example 1" per-view="2"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ><bb-card
          ><h3>Slide 2</h3>
          <p>Some words about number 2.</p></bb-card
        ><bb-card
          ><h3>Slide 3</h3>
          <p>Some words about number 3.</p></bb-card
        ><bb-card
          ><h3>Slide 4</h3>
          <p>Some words about number 4.</p></bb-card
        ><bb-card
          ><h3>Slide 5</h3>
          <p>Some words about number 5.</p></bb-card
        ></bb-carousel
      ><bb-carousel label="Example 2" per-view="1.2"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ><bb-card
          ><h3>Slide 2</h3>
          <p>Some words about number 2.</p></bb-card
        ><bb-card
          ><h3>Slide 3</h3>
          <p>Some words about number 3.</p></bb-card
        ><bb-card
          ><h3>Slide 4</h3>
          <p>Some words about number 4.</p></bb-card
        ></bb-carousel
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-carousel label="Example 3" data-accent="mint"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ><bb-card
          ><h3>Slide 2</h3>
          <p>Some words about number 2.</p></bb-card
        ><bb-card
          ><h3>Slide 3</h3>
          <p>Some words about number 3.</p></bb-card
        ></bb-carousel
      ><bb-carousel label="Example 4" data-accent="peach"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ><bb-card
          ><h3>Slide 2</h3>
          <p>Some words about number 2.</p></bb-card
        ><bb-card
          ><h3>Slide 3</h3>
          <p>Some words about number 3.</p></bb-card
        ></bb-carousel
      ><bb-carousel label="Example 5" data-accent="sky"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ><bb-card
          ><h3>Slide 2</h3>
          <p>Some words about number 2.</p></bb-card
        ><bb-card
          ><h3>Slide 3</h3>
          <p>Some words about number 3.</p></bb-card
        ></bb-carousel
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-carousel label="Example 6"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ></bb-carousel
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-carousel label="Example 7" per-view="3" style="--bb-carousel-gap:8px"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ><bb-card
          ><h3>Slide 2</h3>
          <p>Some words about number 2.</p></bb-card
        ><bb-card
          ><h3>Slide 3</h3>
          <p>Some words about number 3.</p></bb-card
        ><bb-card
          ><h3>Slide 4</h3>
          <p>Some words about number 4.</p></bb-card
        ><bb-card
          ><h3>Slide 5</h3>
          <p>Some words about number 5.</p></bb-card
        ><bb-card
          ><h3>Slide 6</h3>
          <p>Some words about number 6.</p></bb-card
        ></bb-carousel
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-carousel label="Example 8" index="1"
        ><bb-card
          ><h3>Slide 1</h3>
          <p>Some words about number 1.</p></bb-card
        ><bb-card
          ><h3>Slide 2</h3>
          <p>Some words about number 2.</p></bb-card
        ><bb-card
          ><h3>Slide 3</h3>
          <p>Some words about number 3.</p></bb-card
        ></bb-carousel
      >
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-carousel label=${theme}
              ><bb-card
                ><h3>Slide 1</h3>
                <p>Some words about number 1.</p></bb-card
              ><bb-card
                ><h3>Slide 2</h3>
                <p>Some words about number 2.</p></bb-card
              ><bb-card
                ><h3>Slide 3</h3>
                <p>Some words about number 3.</p></bb-card
              ></bb-carousel
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { index: 0, perView: 1 },
  argTypes: { index: { control: 'number' }, perView: { control: 'number' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-carousel index=${args['index'] as number} per-view=${args['perView'] as number}
      ><bb-card
        ><h3>Slide 1</h3>
        <p>Some words about number 1.</p></bb-card
      ><bb-card
        ><h3>Slide 2</h3>
        <p>Some words about number 2.</p></bb-card
      ><bb-card
        ><h3>Slide 3</h3>
        <p>Some words about number 3.</p></bb-card
      ><bb-card
        ><h3>Slide 4</h3>
        <p>Some words about number 4.</p></bb-card
      ><bb-card
        ><h3>Slide 5</h3>
        <p>Some words about number 5.</p></bb-card
      ></bb-carousel
    >`,
};
