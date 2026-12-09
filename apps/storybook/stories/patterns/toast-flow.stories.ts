import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../../../packages/core/src/components/button/index.js';
import { toast } from '../../../../packages/core/src/components/toast/index.js';
import type {
  BbToastRegion,
  ToastHandle,
} from '../../../../packages/core/src/components/toast/index.js';

import { card, heading, inner, note, page, pick, row } from './shared.js';

const copy = {
  tr: {
    title: 'Bildirim akışı',
    intro:
      'Her düğme toast() çağırır. Bölge aynı anda en fazla üç bildirim gösterir; fazlası sırada bekler.',
    info: 'Bilgi',
    success: 'Başarı',
    warning: 'Uyarı',
    error: 'Hata',
    undo: 'Eylemli',
    burst: 'Beş bildirim',
    dismissAll: 'Hepsini kapat',
    messages: {
      info: 'Yeni sürüm hazır.',
      success: 'Değişiklikler kaydedildi.',
      warning: 'Depolama alanı dolmak üzere.',
      error: 'Bağlantı kurulamadı.',
    },
    headings: { info: 'Bilgi', success: 'Kaydedildi', warning: 'Dikkat', error: 'Hata' },
    action: 'Geri al',
    actionMessage: 'Not silindi.',
    queued: (n: number) => `Sıra ${n}`,
    count: 'Açık bildirim',
  },
  en: {
    title: 'Toast flow',
    intro:
      'Each button calls toast(). The region shows at most three at once; the rest wait their turn.',
    info: 'Info',
    success: 'Success',
    warning: 'Warning',
    error: 'Error',
    undo: 'With action',
    burst: 'Five toasts',
    dismissAll: 'Dismiss all',
    messages: {
      info: 'A new version is ready.',
      success: 'Changes saved.',
      warning: 'Storage is almost full.',
      error: 'Could not connect.',
    },
    headings: { info: 'Info', success: 'Saved', warning: 'Careful', error: 'Error' },
    action: 'Undo',
    actionMessage: 'Note deleted.',
    queued: (n: number) => `Queue ${n}`,
    count: 'Open toasts',
  },
};

const meta: Meta = {
  title: 'Patterns/Toast flow',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

type Variant = 'info' | 'success' | 'warning' | 'error';
const variants: Variant[] = ['info', 'success', 'warning', 'error'];

function regionOf(from: Element): BbToastRegion | undefined {
  return from.closest('section')?.querySelector<BbToastRegion>('bb-toast-region') ?? undefined;
}

function flow() {
  const c = pick(copy);
  const open: ToastHandle[] = [];
  let queued = 0;
  const track = (handle: ToastHandle, onChange: () => void): void => {
    open.push(handle);
    onChange();
    void handle.closed.then(() => {
      open.splice(open.indexOf(handle), 1);
      onChange();
    });
  };
  const counter = (from: Element): HTMLElement | null =>
    from.closest('section')?.querySelector<HTMLElement>('[data-testid="toast-count"]') ?? null;
  const update = (from: Element) => (): void => {
    const el = counter(from);
    if (el) el.textContent = String(open.length);
  };
  const show = (event: Event, variant: Variant): void => {
    const from = event.currentTarget as Element;
    const region = regionOf(from);
    track(
      toast({
        message: c.messages[variant],
        heading: c.headings[variant],
        variant,
        duration: 0,
        ...(region ? { region } : {}),
        testId: `toast-${variant}`,
      }),
      update(from),
    );
  };
  return html`
    <section style=${page} aria-labelledby="pattern-toast-title">
      <h2 id="pattern-toast-title" style=${heading}>${c.title}</h2>
      <p style=${note}>${c.intro}</p>
      <div style=${card}>
        <div style=${row}>
          ${variants.map(
            (variant) => html`
              <bb-button
                data-testid="toast-open-${variant}"
                variant=${variant === 'error' ? 'danger' : 'solid'}
                @click=${(e: Event) => show(e, variant)}
                >${c[variant]}</bb-button
              >
            `,
          )}
        </div>
        <div style=${row}>
          <bb-button
            data-testid="toast-open-action"
            variant="ghost"
            @click=${(e: Event) => {
              const from = e.currentTarget as Element;
              const region = regionOf(from);
              track(
                toast({
                  message: c.actionMessage,
                  duration: 0,
                  ...(region ? { region } : {}),
                  action: { label: c.action },
                  testId: 'toast-action',
                }),
                update(from),
              );
            }}
            >${c.undo}</bb-button
          >
          <bb-button
            data-testid="toast-open-burst"
            variant="ghost"
            @click=${(e: Event) => {
              const from = e.currentTarget as Element;
              const region = regionOf(from);
              for (let i = 1; i <= 5; i += 1) {
                queued += 1;
                track(
                  toast({
                    message: c.queued(queued),
                    duration: 0,
                    ...(region ? { region } : {}),
                    testId: `toast-burst-${queued}`,
                  }),
                  update(from),
                );
              }
            }}
            >${c.burst}</bb-button
          >
          <bb-button
            data-testid="toast-dismiss-all"
            variant="ghost"
            @click=${() => open.slice().forEach((handle) => handle.dismiss())}
            >${c.dismissAll}</bb-button
          >
        </div>
        <p style=${note}>${c.count}: <span data-testid="toast-count" role="status">0</span></p>
      </div>
      <bb-toast-region data-testid="toast-region" placement="bottom-end"></bb-toast-region>
    </section>
  `;
}

export const Default: Story = {
  render: () => flow(),
};

/** Opening each variant adds a toast; the close button and the API dismiss them. */
export const OpenAndDismiss: Story = {
  render: () => flow(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const count = canvas.getByTestId('toast-count');

    await userEvent.click(canvas.getByTestId('toast-open-info'));
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="toast-info"]')).not.toBeNull(),
    );
    expect(count.textContent).toBe('1');

    await userEvent.click(canvas.getByTestId('toast-open-error'));
    await waitFor(() => expect(count.textContent).toBe('2'));

    // The close button lives in the toast shadow root.
    const infoToast = canvasElement.querySelector('[data-testid="toast-info"]');
    await userEvent.click(inner<HTMLButtonElement>(infoToast, '[part~="close"]'));
    await waitFor(() => expect(count.textContent).toBe('1'));

    await userEvent.click(canvas.getByTestId('toast-dismiss-all'));
    await waitFor(() => expect(count.textContent).toBe('0'));
  },
};

/** The region shows three toasts; the others wait and appear as room frees up. */
export const Stack: Story = {
  render: () => flow(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const count = canvas.getByTestId('toast-count');
    await userEvent.click(canvas.getByTestId('toast-open-burst'));
    await waitFor(() => expect(count.textContent).toBe('5'));
    await userEvent.click(canvas.getByTestId('toast-dismiss-all'));
    await waitFor(() => expect(count.textContent).toBe('0'));
  },
};
