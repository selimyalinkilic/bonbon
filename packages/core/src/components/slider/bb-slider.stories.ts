import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';
const price = (value: number) => `$${value.toFixed(2)}`;

export default {
  title: 'Components/Slider',
  component: 'bb-slider',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`
    <bb-slider data-testid="volume" label="Volume" value="40" show-value unit="percent"></bb-slider>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-slider label="Without a number" value="60"></bb-slider>
      <bb-slider
        label="Distance"
        min="1"
        max="10"
        value="4"
        show-value
        unit="kilometer"
        description="Counted from the shop"
      ></bb-slider>
      <bb-slider label="Rating" min="1" max="5" value="3" show-value></bb-slider>
      <bb-slider
        label="Tip"
        max="5"
        step="0.25"
        value="1.5"
        show-value
        .formatValue=${price}
      ></bb-slider>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      ${['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'].map(
        (accent) =>
          html`<bb-slider data-accent=${accent} label=${accent} value="60" show-value></bb-slider>`,
      )}
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-slider label="Lowest" value="0" show-value></bb-slider>
      <bb-slider label="Highest" value="100" show-value></bb-slider>
      <bb-slider label="Disabled" value="60" show-value disabled></bb-slider>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-slider size="sm" label="Small" value="40"></bb-slider>
      <bb-slider size="md" label="Medium" value="40"></bb-slider>
      <bb-slider size="lg" label="Large" value="40"></bb-slider>
    </div>
  `,
};

/** Click far from the thumb: it springs over. While dragging it stays under the finger. */
export const Motion = {
  render: () => html`
    <div style=${row}>
      <bb-slider label="Click the track" value="10" show-value></bb-slider>
      <bb-slider label="Large steps" max="4" value="1" show-value></bb-slider>
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-slider
              label="Volume (${theme})"
              value="40"
              show-value
              unit="percent"
              description="For this device"
            ></bb-slider>
            <bb-slider label="Disabled (${theme})" value="60" disabled></bb-slider>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: {
    label: 'Volume',
    description: '',
    value: 40,
    min: 0,
    max: 100,
    step: 1,
    showValue: true,
    unit: 'percent',
    size: 'md',
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    value: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    showValue: { control: 'boolean' },
    unit: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-slider
      label=${args['label'] as string}
      description=${args['description'] as string}
      min=${args['min'] as number}
      max=${args['max'] as number}
      step=${args['step'] as number}
      value=${args['value'] as number}
      unit=${args['unit'] as string}
      size=${args['size'] as string}
      ?show-value=${args['showValue'] as boolean}
      ?disabled=${args['disabled'] as boolean}
    ></bb-slider>
  `,
};
