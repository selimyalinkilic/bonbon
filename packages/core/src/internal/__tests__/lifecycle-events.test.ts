/**
 * Open and close events belong to one element. If they bubbled, a select inside a dialog would
 * run the dialog's `bb-close` handler, and an app that keeps `open` in state would close it.
 */
import { afterEach, expect, it, vi } from 'vitest';

import type { BbDialog } from '../../components/dialog/class.js';
import '../../components/dialog/index.js';
import '../../components/select/index.js';
import '../../components/toast/index.js';
import '../../components/tooltip/index.js';

afterEach(() => document.body.replaceChildren());

const EVENTS = ['bb-open', 'bb-after-open', 'bb-request-close', 'bb-close', 'bb-after-close'];

it('events of nested elements do not reach the dialog around them', async () => {
  document.body.innerHTML = `<bb-dialog id="outer" label="Dış">
    <bb-select label="Rol"><bb-option value="a">A</bb-option></bb-select>
    <bb-tooltip content="İpucu"><button type="button">?</button></bb-tooltip>
    <bb-toast duration="0">Kaydedildi</bb-toast>
    <bb-dialog id="inner" label="İç">x</bb-dialog>
  </bb-dialog>`;
  const outer = document.querySelector<BbDialog>('#outer')!;
  const afterOpen = new Promise((resolve) =>
    outer.addEventListener('bb-after-open', resolve, { once: true }),
  );
  outer.show();
  await afterOpen;

  const reached = vi.fn();
  for (const type of EVENTS) outer.addEventListener(type, (e) => reached(e.type, e.target));

  const own: string[] = [];
  const run = async (selector: string, open: () => void, close: () => void) => {
    const el = document.querySelector(selector)!;
    for (const type of EVENTS) el.addEventListener(type, () => own.push(`${selector} ${type}`));
    open();
    await vi.waitFor(() => expect(own).toContain(`${selector} bb-open`));
    close();
    await vi.waitFor(() => expect(own).toContain(`${selector} bb-close`));
  };

  const trigger = document.querySelector('bb-select')!.shadowRoot!.querySelector('button')!;
  await run(
    'bb-select',
    () => trigger.click(),
    () => trigger.click(),
  );
  const tooltip = document.querySelector('bb-tooltip')!;
  await run(
    'bb-tooltip',
    () => (tooltip.open = true),
    () => (tooltip.open = false),
  );
  const inner = document.querySelector<BbDialog>('#inner')!;
  await run(
    '#inner',
    () => inner.show(),
    () => inner.close(),
  );
  await vi.waitFor(() => expect(own).toContain('#inner bb-after-close'));
  const toast = document.querySelector('bb-toast')!;
  const toastClosed = vi.fn();
  toast.addEventListener('bb-close', toastClosed);
  toast.dismiss('api');
  await vi.waitFor(() => expect(toastClosed).toHaveBeenCalled());

  expect(reached).not.toHaveBeenCalled();
  expect(outer.open).toBe(true);
});
