import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../../../packages/core/src/components/input/index.js';
import '../../../../packages/core/src/components/select/index.js';
import '../../../../packages/core/src/components/checkbox/index.js';
import '../../../../packages/core/src/components/radio/index.js';
import '../../../../packages/core/src/components/switch/index.js';
import '../../../../packages/core/src/components/button/index.js';

import { card, heading, inner, note, output, page, pick, row, subheading } from './shared.js';

const copy = {
  tr: {
    title: 'Üyelik formu',
    intro: 'Zorunlu alanlar boşsa gönderim durur ve hata alanın altında görünür.',
    name: 'Ad',
    nameDesc: 'En az iki karakter',
    city: 'Şehir',
    cityPlaceholder: 'Bir şehir seç',
    plan: 'Plan',
    free: 'Ücretsiz',
    pro: 'Pro',
    terms: 'Koşulları okudum',
    news: 'Bülten gönder',
    submit: 'Gönder',
    reset: 'Temizle',
    summary: (n: number) => `${n} alan eksik veya hatalı.`,
    resultTitle: 'Gönderilen veri',
    resultEmpty: 'Henüz gönderilmedi.',
    ok: 'Form gönderildi.',
    istanbul: 'İstanbul',
    ankara: 'Ankara',
    izmir: 'İzmir',
  },
  en: {
    title: 'Membership form',
    intro: 'Empty required fields stop the submit and show the error under the field.',
    name: 'Name',
    nameDesc: 'At least two characters',
    city: 'City',
    cityPlaceholder: 'Pick a city',
    plan: 'Plan',
    free: 'Free',
    pro: 'Pro',
    terms: 'I have read the terms',
    news: 'Send the newsletter',
    submit: 'Submit',
    reset: 'Clear',
    summary: (n: number) => `${n} field(s) missing or invalid.`,
    resultTitle: 'Submitted data',
    resultEmpty: 'Nothing submitted yet.',
    ok: 'Form submitted.',
    istanbul: 'Istanbul',
    ankara: 'Ankara',
    izmir: 'Izmir',
  },
};

const meta: Meta = {
  title: 'Patterns/Form',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

interface Validatable extends Element {
  validity?: ValidityState;
}

function invalidCount(form: HTMLFormElement): number {
  return [...form.elements].filter((el) => {
    const control = el as Validatable;
    return control.validity !== undefined && !control.validity.valid;
  }).length;
}

function formTemplate() {
  const c = pick(copy);
  const onInvalid = (event: Event): void => {
    const form = (event.currentTarget as HTMLElement).closest('form');
    if (!form) return;
    // Every invalid control fires its own event; count once after they all ran.
    queueMicrotask(() => {
      const summary = form.querySelector<HTMLElement>('[data-testid="form-summary"]');
      if (summary) summary.textContent = c.summary(invalidCount(form));
    });
  };
  const onSubmit = (event: SubmitEvent): void => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const data: Record<string, string> = {};
    new FormData(form).forEach((value, key) => {
      data[key] = String(value);
    });
    const summary = form.querySelector<HTMLElement>('[data-testid="form-summary"]');
    if (summary) summary.textContent = c.ok;
    const result = form.querySelector<HTMLElement>('[data-testid="form-result"]');
    if (result) result.textContent = JSON.stringify(data, null, 2);
  };
  const onReset = (event: Event): void => {
    const form = event.currentTarget as HTMLFormElement;
    const summary = form.querySelector<HTMLElement>('[data-testid="form-summary"]');
    if (summary) summary.textContent = '';
    const result = form.querySelector<HTMLElement>('[data-testid="form-result"]');
    if (result) result.textContent = c.resultEmpty;
  };
  return html`
    <section style=${page} aria-labelledby="pattern-form-title">
      <h2 id="pattern-form-title" style=${heading}>${c.title}</h2>
      <p style=${note}>${c.intro}</p>
      <form
        style=${card}
        data-testid="pattern-form"
        aria-labelledby="pattern-form-title"
        @submit=${onSubmit}
        @reset=${onReset}
        @invalid=${{ handleEvent: onInvalid, capture: true }}
      >
        <bb-input
          data-testid="form-name"
          name="name"
          label=${c.name}
          description=${c.nameDesc}
          autocomplete="name"
          minlength="2"
          required
        ></bb-input>
        <bb-select
          data-testid="form-city"
          name="city"
          label=${c.city}
          placeholder=${c.cityPlaceholder}
          required
        >
          <bb-option value="istanbul">${c.istanbul}</bb-option>
          <bb-option value="ankara">${c.ankara}</bb-option>
          <bb-option value="izmir">${c.izmir}</bb-option>
        </bb-select>
        <bb-radio-group data-testid="form-plan" name="plan" value="free">
          <span slot="label">${c.plan}</span>
          <bb-radio value="free">${c.free}</bb-radio>
          <bb-radio value="pro">${c.pro}</bb-radio>
        </bb-radio-group>
        <bb-checkbox data-testid="form-terms" name="terms" value="accepted" required
          >${c.terms}</bb-checkbox
        >
        <bb-switch data-testid="form-news" name="news" value="on">${c.news}</bb-switch>
        <div style=${row}>
          <bb-button data-testid="form-submit" type="submit">${c.submit}</bb-button>
          <bb-button data-testid="form-reset" type="reset" variant="ghost">${c.reset}</bb-button>
        </div>
        <p data-testid="form-summary" role="status" style=${note}></p>
        <h3 style=${subheading}>${c.resultTitle}</h3>
        <pre data-testid="form-result" style=${output}>${c.resultEmpty}</pre>
      </form>
    </section>
  `;
}

export const Default: Story = {
  render: () => formTemplate(),
};

/** Submitting the empty form shows the errors; filling it in returns the FormData as JSON. */
export const ValidationAndSubmit: Story = {
  render: () => formTemplate(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvas.getByTestId<HTMLFormElement>('pattern-form');
    const summary = canvas.getByTestId('form-summary');
    const result = canvas.getByTestId('form-result');
    const nameField = canvas.getByTestId('form-name');

    // 1. Empty submit: blocked, summary and the inline error appear.
    await userEvent.click(canvas.getByTestId('form-submit'));
    await waitFor(() => expect(summary.textContent).toMatch(/\d/));
    await waitFor(() => expect(nameField).toHaveAttribute('data-state', 'invalid'));
    expect(result.textContent).not.toContain('"name"');

    // 2. Fill every required control, then submit.
    await userEvent.type(inner<HTMLInputElement>(nameField, 'input'), 'Deniz');
    const city = canvas.getByTestId('form-city') as HTMLElement & {
      value: string;
      updateComplete: Promise<boolean>;
    };
    city.value = 'ankara';
    await city.updateComplete;
    await userEvent.click(canvas.getByTestId('form-terms'));
    await userEvent.click(canvas.getByTestId('form-news'));
    await userEvent.click(canvas.getByTestId('form-submit'));

    await waitFor(() => expect(result.textContent).toContain('"name": "Deniz"'));
    const data = JSON.parse(result.textContent ?? '{}') as Record<string, string>;
    expect(data['city']).toBe('ankara');
    expect(data['plan']).toBe('free');
    expect(data['terms']).toBe('accepted');
    expect(data['news']).toBe('on');
    expect(form).toBeInTheDocument();
  },
};

/** Clear resets the controls and the result panel. */
export const Reset: Story = {
  render: () => formTemplate(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nameField = canvas.getByTestId('form-name');
    const control = inner<HTMLInputElement>(nameField, 'input');
    await userEvent.type(control, 'Deniz');
    await expect(control).toHaveValue('Deniz');
    await userEvent.click(canvas.getByTestId('form-reset'));
    await waitFor(() => expect(control).toHaveValue(''));
    expect(canvas.getByTestId('form-summary').textContent).toBe('');
  },
};
