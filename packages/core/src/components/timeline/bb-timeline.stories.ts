import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Timeline',
  component: 'bb-timeline',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-timeline data-testid="it" label="Order">
      <bb-timeline-item time="Monday, 09:12" heading="Order placed"
        >Two cups and a bag of beans.</bb-timeline-item
      >
      <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
        >The courier has your parcel.</bb-timeline-item
      >
      <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
    </bb-timeline>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-timeline label="Order" align="alternate">
        <bb-timeline-item time="Monday, 09:12" heading="Order placed"
          >Two cups and a bag of beans.</bb-timeline-item
        >
        <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
          >The courier has your parcel.</bb-timeline-item
        >
        <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
      </bb-timeline>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-timeline data-accent="mint" label="Order">
        <bb-timeline-item time="Monday, 09:12" heading="Order placed"
          >Two cups and a bag of beans.</bb-timeline-item
        >
        <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
          >The courier has your parcel.</bb-timeline-item
        >
        <bb-timeline-item
          time="Thursday"
          heading="Delivered"
          status="upcoming"
        ></bb-timeline-item> </bb-timeline
      ><bb-timeline data-accent="peach" label="Order">
        <bb-timeline-item time="Monday, 09:12" heading="Order placed"
          >Two cups and a bag of beans.</bb-timeline-item
        >
        <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
          >The courier has your parcel.</bb-timeline-item
        >
        <bb-timeline-item
          time="Thursday"
          heading="Delivered"
          status="upcoming"
        ></bb-timeline-item> </bb-timeline
      ><bb-timeline data-accent="sky" label="Order">
        <bb-timeline-item time="Monday, 09:12" heading="Order placed"
          >Two cups and a bag of beans.</bb-timeline-item
        >
        <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
          >The courier has your parcel.</bb-timeline-item
        >
        <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
      </bb-timeline>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-timeline label="Order">
        <bb-timeline-item time="Monday, 09:12" heading="Order placed"
          >Two cups and a bag of beans.</bb-timeline-item
        >
        <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
          >The courier has your parcel.</bb-timeline-item
        >
        <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
      </bb-timeline>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-timeline label="Order">
        <bb-timeline-item time="Monday, 09:12" heading="Order placed"
          >Two cups and a bag of beans.</bb-timeline-item
        >
        <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
          >The courier has your parcel.</bb-timeline-item
        >
        <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
      </bb-timeline>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-timeline label="Order">
        <bb-timeline-item time="Monday, 09:12" heading="Order placed"
          >Two cups and a bag of beans.</bb-timeline-item
        >
        <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
          >The courier has your parcel.</bb-timeline-item
        >
        <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
      </bb-timeline>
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
            <bb-timeline label="Order">
              <bb-timeline-item time="Monday, 09:12" heading="Order placed"
                >Two cups and a bag of beans.</bb-timeline-item
              >
              <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
                >The courier has your parcel.</bb-timeline-item
              >
              <bb-timeline-item
                time="Thursday"
                heading="Delivered"
                status="upcoming"
              ></bb-timeline-item>
            </bb-timeline>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { align: 'alternate' },
  argTypes: { align: { control: 'inline-radio', options: ['start', 'alternate'] } },
  render: (args: Record<string, unknown>) =>
    html`<bb-timeline align=${args['align'] as string} label="Order">
      <bb-timeline-item time="Monday, 09:12" heading="Order placed"
        >Two cups and a bag of beans.</bb-timeline-item
      >
      <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current"
        >The courier has your parcel.</bb-timeline-item
      >
      <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
    </bb-timeline>`,
};
