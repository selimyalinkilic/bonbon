/**
 * Unit tests for bb-select and bb-option, run in a real browser by Vitest browser mode.
 *
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then wait for the elements before reading the DOM.
 * - Keys are real key presses through `userEvent`; internals are reached through `part` only.
 * - No sleeps: the list opening is awaited with `vi.waitFor` or `updateComplete`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbOption, BbSelect } from '../class.js';
import '../index.js';

const OPTIONS = `
  <bb-option value="ankara">Ankara</bb-option>
  <bb-option value="bursa" selected>Bursa</bb-option>
  <bb-option value="denizli">Denizli</bb-option>
  <bb-option value="mugla" disabled>Muğla</bb-option>
  <bb-option value="edirne">Edirne</bb-option>`;

/** Mount a form with the markup inside, wait for the first render, and return both. */
async function fixture(
  selectAttrs: string,
  options: string = OPTIONS,
): Promise<{ form: HTMLFormElement; el: BbSelect }> {
  const form = document.createElement('form');
  form.innerHTML = `<bb-select ${selectAttrs}>${options}</bb-select>`;
  document.body.append(form);
  const el = form.querySelector<BbSelect>('bb-select');
  if (!el) throw new Error('fixture: no bb-select in markup');
  await el.updateComplete;
  await Promise.all(
    Array.from(el.querySelectorAll<BbOption>('bb-option'), (o) => o.updateComplete),
  );
  return { form, el };
}

/** The option with the given value. */
function option(el: BbSelect, value: string): BbOption {
  const found = el.querySelector<BbOption>(`bb-option[value="${value}"]`);
  if (!found) throw new Error(`fixture: no option ${value}`);
  return found;
}

/** A shadow part of the select. */
function part(el: BbSelect, name: string): HTMLElement {
  const node = el.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  if (!node) throw new Error(`part ${name} not rendered`);
  return node;
}

/** The trigger button, which owns the keyboard. */
function trigger(el: BbSelect): HTMLButtonElement {
  return part(el, 'trigger') as HTMLButtonElement;
}

/** Open the list with a click on the trigger and wait until it reports open. */
async function openList(el: BbSelect): Promise<void> {
  trigger(el).focus();
  trigger(el).click();
  await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('open'));
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-select value and display', () => {
  it('shows the text of an option rendered by Lit, without its binding markers', async () => {
    const { el } = await fixture(
      'name="dil" label="Dil"',
      '<bb-option value="tr" selected><!--?lit$747068023$-->Türkçe</bb-option><bb-option value="en"><!--?lit$747068024$-->English</bb-option>',
    );
    expect(option(el, 'tr').label).toBe('Türkçe');
    expect(part(el, 'value').textContent?.trim()).toBe('Türkçe');
  });

  it('takes the value of the option marked selected in markup', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    expect(el.value).toBe('bursa');
    expect(el.getAttribute('data-value')).toBe('bursa');
    expect(part(el, 'value').textContent?.trim()).toBe('Bursa');
  });

  it('marks only the chosen option as selected', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    expect(option(el, 'bursa').selected).toBe(true);
    expect(option(el, 'ankara').selected).toBe(false);
    expect(option(el, 'bursa').getAttribute('aria-selected')).toBe('true');
    expect(option(el, 'ankara').getAttribute('aria-selected')).toBe('false');
  });

  it('shows the placeholder and no data-value when nothing is chosen', async () => {
    const { el } = await fixture(
      'name="sehir" label="Şehir" placeholder="Şehir seç"',
      OPTIONS.replace(' selected', ''),
    );
    expect(el.value).toBe('');
    expect(el.hasAttribute('data-value')).toBe(false);
    expect(part(el, 'value').textContent?.trim()).toBe('Şehir seç');
  });

  it('exposes the trigger as a combobox that is collapsed', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    expect(trigger(el).getAttribute('role')).toBe('combobox');
    expect(trigger(el).getAttribute('aria-expanded')).toBe('false');
  });
});

describe('bb-select form participation', () => {
  it('submits the value under its name', async () => {
    const { form } = await fixture('name="sehir" label="Şehir"');
    expect(new FormData(form).get('sehir')).toBe('bursa');
  });

  it('restores the initial value on form reset', async () => {
    const { form, el } = await fixture('name="sehir" label="Şehir"');
    el.value = 'edirne';
    await el.updateComplete;
    form.reset();
    expect(el.value).toBe('bursa');
  });

  it('is invalid when required and nothing is chosen', async () => {
    const { el } = await fixture(
      'name="sehir" label="Şehir" required',
      OPTIONS.replace(' selected', ''),
    );
    expect(el.checkValidity()).toBe(false);
    el.value = 'ankara';
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });
});

describe('bb-select keyboard (APG select-only combobox)', () => {
  it('opens with ArrowDown and moves past the disabled option', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    trigger(el).focus();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('open'));
    // The list opens on the selected option (bursa): denizli is one step down, edirne two.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await vi.waitFor(() => expect(option(el, 'edirne').hasAttribute('data-active')).toBe(true));
    expect(option(el, 'mugla').hasAttribute('data-active')).toBe(false);
  });

  it('commits the active option with Enter', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    trigger(el).focus();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('open'));
    // From the selected bursa: denizli, then edirne (the disabled mugla is skipped).
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(el.value).toBe('edirne');
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('closed'));
  });

  it('jumps to the first and last enabled option with Home and End', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    trigger(el).focus();
    await userEvent.keyboard('{Home}');
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('open'));
    expect(option(el, 'ankara').hasAttribute('data-active')).toBe(true);
    await userEvent.keyboard('{End}');
    expect(option(el, 'edirne').hasAttribute('data-active')).toBe(true);
  });

  it('closes with Escape and keeps the value', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    trigger(el).focus();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('open'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('closed'));
    expect(el.value).toBe('bursa');
    expect(el.shadowRoot?.activeElement).toBe(trigger(el));
  });

  it('changes the value by typing a letter while closed', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    trigger(el).focus();
    await userEvent.keyboard('d');
    expect(el.value).toBe('denizli');
  });
});

describe('bb-select options', () => {
  it('chooses an option on click and closes the list', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    await openList(el);
    option(el, 'ankara').click();
    expect(el.value).toBe('ankara');
    await vi.waitFor(() => expect(el.getAttribute('data-state')).toBe('closed'));
  });

  it('ignores a click on a disabled option', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    await openList(el);
    option(el, 'mugla').click();
    expect(el.value).toBe('bursa');
  });

  it('sets aria-disabled on a disabled option', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    expect(option(el, 'mugla').getAttribute('aria-disabled')).toBe('true');
    expect(option(el, 'ankara').hasAttribute('aria-disabled')).toBe(false);
  });
});

describe('bb-select events', () => {
  it('fires input and change once when the value changes', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    const input = vi.fn();
    const change = vi.fn();
    el.addEventListener('input', input);
    el.addEventListener('change', change);
    await openList(el);
    option(el, 'ankara').click();
    expect(input).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it('fires no change when the same option is chosen again', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    const change = vi.fn();
    el.addEventListener('change', change);
    await openList(el);
    option(el, 'bursa').click();
    expect(change).not.toHaveBeenCalled();
  });

  it('fires bb-open and bb-close around the list', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    const opened = vi.fn();
    const closed = vi.fn();
    el.addEventListener('bb-open', opened);
    el.addEventListener('bb-close', closed);
    await openList(el);
    await userEvent.keyboard('{Escape}');
    expect(opened).toHaveBeenCalledTimes(1);
    expect(closed).toHaveBeenCalledTimes(1);
  });
});

describe('bb-select disabled', () => {
  it('disables the trigger and does not open', async () => {
    const { el } = await fixture('name="sehir" label="Şehir" disabled');
    expect(trigger(el).disabled).toBe(true);
    trigger(el).click();
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('closed');
  });
});

describe('bb-select motion state', () => {
  it('carries data-animating while the list opens and closes, and clears it afterwards', async () => {
    const { el } = await fixture('name="sehir" label="Şehir"');
    expect(el.hasAttribute('data-animating')).toBe(false);
    trigger(el).click();
    await el.updateComplete;
    expect(el.hasAttribute('data-animating')).toBe(true);
    await vi.waitFor(() => expect(el.hasAttribute('data-animating')).toBe(false), {
      timeout: 3000,
    });
    trigger(el).click();
    await el.updateComplete;
    expect(el.hasAttribute('data-animating')).toBe(true);
    await vi.waitFor(() => expect(el.hasAttribute('data-animating')).toBe(false), {
      timeout: 3000,
    });
  });
});
