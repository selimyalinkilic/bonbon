import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import '../../../../packages/core/src/components/dialog/index.js';
import '../../../../packages/core/src/components/button/index.js';
import '../../../../packages/core/src/components/input/index.js';
import type { BbDialog } from '../../../../packages/core/src/components/dialog/index.js';

import { card, deepActive, heading, inner, note, page, pick, row } from './shared.js';

const copy = {
  tr: {
    title: 'Silme onayı',
    intro: 'Silmeden önce sorulur. Escape ve Vazgeç pencereyi kapatır, odak düğmeye döner.',
    itemName: 'Taslak notu',
    delete: 'Sil',
    restore: 'Geri yükle',
    deleted: 'Not silindi.',
    present: 'Not duruyor.',
    confirmTitle: 'Notu sil',
    confirmBody: 'Bu not silinecek. Geri yüklemek için silme sonrası düğmeyi kullanabilirsin.',
    cancel: 'Vazgeç',
    confirm: 'Notu sil',
    editTitle: 'Taslağı düzenle',
    editIntro: 'Kaydedilmemiş değişiklik varken kapatma isteği durdurulur.',
    edit: 'Taslağı düzenle',
    draft: 'Taslak metni',
    save: 'Kaydet',
    discard: 'Değişiklikleri at',
    blocked: 'Kaydedilmemiş değişiklik var. Kaydet ya da değişiklikleri at.',
    closedBy: 'Son kapatma isteği',
  },
  en: {
    title: 'Delete confirmation',
    intro:
      'Asks before deleting. Escape and Cancel close the dialog and focus returns to the button.',
    itemName: 'Draft note',
    delete: 'Delete',
    restore: 'Restore',
    deleted: 'Note deleted.',
    present: 'Note is kept.',
    confirmTitle: 'Delete the note',
    confirmBody: 'This note will be deleted. You can restore it with the button after deleting.',
    cancel: 'Cancel',
    confirm: 'Delete the note',
    editTitle: 'Edit the draft',
    editIntro: 'The close request is stopped while there are unsaved changes.',
    edit: 'Edit the draft',
    draft: 'Draft text',
    save: 'Save',
    discard: 'Discard changes',
    blocked: 'There are unsaved changes. Save or discard them.',
    closedBy: 'Last close request',
  },
};

const meta: Meta = {
  title: 'Patterns/Dialog confirm',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj;

const find = <T extends Element>(from: Element, testid: string): T | null =>
  from.closest('section')?.querySelector<T>(`[data-testid="${testid}"]`) ?? null;

function confirmDemo() {
  const c = pick(copy);
  const openConfirm = (e: Event): void => {
    find<BbDialog>(e.currentTarget as Element, 'confirm-dialog')?.show();
  };
  const closeConfirm = (e: Event): void => {
    find<BbDialog>(e.currentTarget as Element, 'confirm-dialog')?.close();
  };
  const doDelete = (e: Event): void => {
    const from = e.currentTarget as Element;
    const status = find<HTMLElement>(from, 'note-status');
    if (status) status.textContent = c.deleted;
    find<HTMLElement>(from, 'note-delete')?.setAttribute('hidden', '');
    find<HTMLElement>(from, 'note-restore')?.removeAttribute('hidden');
    const dialog = find<BbDialog>(from, 'confirm-dialog');
    // Focus cannot return to a hidden button, so it moves to the restore button after closing.
    dialog?.addEventListener(
      'bb-after-close',
      () => inner<HTMLElement>(find<HTMLElement>(from, 'note-restore'), 'button').focus(),
      { once: true },
    );
    dialog?.close();
  };
  const restore = (e: Event): void => {
    const from = e.currentTarget as Element;
    const status = find<HTMLElement>(from, 'note-status');
    if (status) status.textContent = c.present;
    find<HTMLElement>(from, 'note-restore')?.setAttribute('hidden', '');
    find<HTMLElement>(from, 'note-delete')?.removeAttribute('hidden');
  };
  const onRequest = (e: Event): void => {
    const reason = (e as CustomEvent<{ reason: string }>).detail.reason;
    const log = find<HTMLElement>(e.currentTarget as Element, 'close-reason');
    if (log) log.textContent = reason;
  };
  return html`
    <section style=${page} aria-labelledby="pattern-confirm-title">
      <style>
        bb-button[hidden] {
          display: none;
        }
      </style>
      <h2 id="pattern-confirm-title" style=${heading}>${c.title}</h2>
      <p style=${note}>${c.intro}</p>
      <div style=${card}>
        <div style=${row}>
          <strong>${c.itemName}</strong>
          <bb-button data-testid="note-delete" variant="danger" @click=${openConfirm}
            >${c.delete}</bb-button
          >
          <bb-button data-testid="note-restore" variant="ghost" hidden @click=${restore}
            >${c.restore}</bb-button
          >
        </div>
        <p style=${note}>
          <span data-testid="note-status" role="status">${c.present}</span>
        </p>
        <p style=${note}>${c.closedBy}: <span data-testid="close-reason">-</span></p>
      </div>
      <bb-dialog data-testid="confirm-dialog" size="sm" @bb-request-close=${onRequest}>
        <h3 slot="heading">${c.confirmTitle}</h3>
        <p>${c.confirmBody}</p>
        <bb-button data-testid="confirm-cancel" slot="footer" variant="ghost" @click=${closeConfirm}
          >${c.cancel}</bb-button
        >
        <bb-button data-testid="confirm-ok" slot="footer" variant="danger" @click=${doDelete}
          >${c.confirm}</bb-button
        >
      </bb-dialog>
    </section>
  `;
}

function guardedDemo() {
  const c = pick(copy);
  let dirty = false;
  let force = false;
  const dialogOf = (from: Element): BbDialog | null => find<BbDialog>(from, 'draft-dialog');
  const setMessage = (from: Element, text: string): void => {
    const message = find<HTMLElement>(from, 'draft-message');
    if (message) message.textContent = text;
  };
  const onRequest = (e: Event): void => {
    const dialog = e.currentTarget as Element;
    const reason = (e as CustomEvent<{ reason: string }>).detail.reason;
    const log = find<HTMLElement>(dialog, 'draft-reason');
    if (log) log.textContent = reason;
    const draft = dialog.querySelector<HTMLElement & { value?: string }>('bb-input');
    if ((dirty || Boolean(draft?.value)) && !force) {
      // Cancelable request: keeping the dialog open until the user decides.
      e.preventDefault();
      setMessage(dialog, c.blocked);
    }
  };
  const finish = (from: Element): void => {
    dirty = false;
    force = true;
    setMessage(from, '');
    dialogOf(from)?.close();
    force = false;
  };
  return html`
    <section style=${page} aria-labelledby="pattern-guard-title">
      <h2 id="pattern-guard-title" style=${heading}>${c.editTitle}</h2>
      <p style=${note}>${c.editIntro}</p>
      <div style=${row}>
        <bb-button
          data-testid="draft-open"
          @click=${(e: Event) => dialogOf(e.currentTarget as Element)?.show()}
          >${c.edit}</bb-button
        >
        <span style=${note}>${c.closedBy}: <span data-testid="draft-reason">-</span></span>
      </div>
      <bb-dialog data-testid="draft-dialog" @bb-request-close=${onRequest}>
        <h3 slot="heading">${c.editTitle}</h3>
        <bb-input
          data-testid="draft-input"
          label=${c.draft}
          @input=${() => {
            dirty = true;
          }}
        ></bb-input>
        <p data-testid="draft-message" role="alert" style=${note}></p>
        <bb-button
          data-testid="draft-discard"
          slot="footer"
          variant="ghost"
          @click=${(e: Event) => finish(e.currentTarget as Element)}
          >${c.discard}</bb-button
        >
        <bb-button
          data-testid="draft-save"
          slot="footer"
          @click=${(e: Event) => finish(e.currentTarget as Element)}
          >${c.save}</bb-button
        >
      </bb-dialog>
    </section>
  `;
}

export const Default: Story = {
  render: () => confirmDemo(),
};

/** Open, cancel with the button and with Escape; focus returns to the trigger each time. */
export const CancelAndFocusReturn: Story = {
  render: () => confirmDemo(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByTestId('note-delete');
    const triggerButton = inner<HTMLButtonElement>(trigger, 'button');
    const dialog = canvas.getByTestId('confirm-dialog') as BbDialog;
    const reason = canvas.getByTestId('close-reason');

    // Focus the real button first: the dialog remembers the focused element to return to.
    triggerButton.focus();
    trigger.click();
    await waitFor(() => expect(dialog.open).toBe(true));
    await waitFor(() => expect(dialog).toHaveAttribute('data-state', 'open'));

    await userEvent.click(canvas.getByTestId('confirm-cancel'));
    await waitFor(() => expect(dialog.open).toBe(false));
    await waitFor(() => expect(deepActive()).toBe(triggerButton), { timeout: 3000 });
    expect(reason.textContent).toBe('api');

    // Escape: the platform fires cancel on the native dialog; the component turns it into a request.
    triggerButton.focus();
    trigger.click();
    await waitFor(() => expect(dialog.open).toBe(true));
    await waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.open).toBe(true));
    inner<HTMLDialogElement>(dialog, 'dialog').dispatchEvent(
      new Event('cancel', { cancelable: true }),
    );
    await waitFor(() => expect(dialog.open).toBe(false));
    expect(reason.textContent).toBe('escape');
    await waitFor(() => expect(deepActive()).toBe(triggerButton), { timeout: 3000 });
  },
};

/** Confirming deletes the note and moves focus to the restore button. */
export const ConfirmDelete: Story = {
  render: () => confirmDemo(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvas.getByTestId('confirm-dialog') as BbDialog;
    canvas.getByTestId('note-delete').click();
    await waitFor(() => expect(dialog.open).toBe(true));
    await userEvent.click(canvas.getByTestId('confirm-ok'));
    await waitFor(() => expect(dialog.open).toBe(false));
    await waitFor(() => expect(canvas.getByTestId('note-status').textContent).toMatch(/\S/));
    expect(canvas.getByTestId('note-restore')).not.toHaveAttribute('hidden');
    expect(canvas.getByTestId('note-delete')).toHaveAttribute('hidden');
  },
};

/** A cancelable bb-request-close keeps the dialog open while the draft is dirty. */
export const CancelableClose: Story = {
  render: () => guardedDemo(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvas.getByTestId('draft-dialog') as BbDialog;
    canvas.getByTestId('draft-open').click();
    await waitFor(() => expect(dialog.open).toBe(true));
    await waitFor(() => expect(dialog.shadowRoot?.querySelector('dialog')?.open).toBe(true));

    // Clean draft: a request closes it.
    inner<HTMLDialogElement>(dialog, 'dialog').dispatchEvent(
      new Event('cancel', { cancelable: true }),
    );
    await waitFor(() => expect(dialog.open).toBe(false));
    await waitFor(() => expect(inner<HTMLDialogElement>(dialog, 'dialog').open).toBe(false));

    // Dirty draft: the request is cancelled and the message appears.
    canvas.getByTestId('draft-open').click();
    await waitFor(() => expect(dialog.open).toBe(true));
    const input = inner<HTMLInputElement>(canvas.getByTestId('draft-input'), 'input');
    input.value = 'abc';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, data: 'abc' }));
    await waitFor(() => expect(input.value).toBe('abc'));
    inner<HTMLDialogElement>(dialog, 'dialog').dispatchEvent(
      new Event('cancel', { cancelable: true }),
    );
    await waitFor(() => expect(canvas.getByTestId('draft-message').textContent).toMatch(/\S/));
    expect(dialog.open).toBe(true);
    expect(canvas.getByTestId('draft-reason').textContent).toBe('escape');

    // Save settles the draft and the dialog closes.
    await userEvent.click(canvas.getByTestId('draft-save'));
    await waitFor(() => expect(dialog.open).toBe(false));
  },
};
