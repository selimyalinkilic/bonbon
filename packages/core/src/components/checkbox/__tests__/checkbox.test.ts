/**
 * Unit tests for bb-checkbox, run in a real browser by Vitest browser mode.
 *
 * Pattern for the bonbon-add-test skill:
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then `await el.updateComplete` before reading the DOM.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbCheckbox } from '../class.js';
import '../index.js';

/** Mount markup, wait for the first render, and return the typed element. */
async function fixture(markup: string): Promise<BbCheckbox> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbCheckbox>('bb-checkbox');
  if (!el) throw new Error('fixture: no bb-checkbox in markup');
  await el.updateComplete;
  return el;
}

/** Mount a form with the checkbox inside and return both. */
async function formFixture(markup: string): Promise<{ form: HTMLFormElement; el: BbCheckbox }> {
  const form = document.createElement('form');
  form.innerHTML = markup;
  document.body.append(form);
  const el = form.querySelector<BbCheckbox>('bb-checkbox');
  if (!el) throw new Error('fixture: no bb-checkbox in form');
  await el.updateComplete;
  return { form, el };
}

/** The shadow part with the given name (`box`, `mark`, `label`, `description`). */
function part(el: BbCheckbox, name: string): Element {
  const node = el.shadowRoot?.querySelector(`[part~="${name}"]`);
  if (!node) throw new Error(`${name} part not rendered`);
  return node;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-checkbox properties', () => {
  it('is unchecked by default with role checkbox and aria-checked false', async () => {
    const el = await fixture('<bb-checkbox>Haber bülteni</bb-checkbox>');
    expect(el.getAttribute('role')).toBe('checkbox');
    expect(el.getAttribute('data-state')).toBe('unchecked');
    expect(el.getAttribute('aria-checked')).toBe('false');
  });

  it('is checked when the checked attribute is present', async () => {
    const el = await fixture('<bb-checkbox checked>Haber bülteni</bb-checkbox>');
    expect(el.getAttribute('data-state')).toBe('checked');
    expect(el.getAttribute('aria-checked')).toBe('true');
  });

  it('reports indeterminate with aria-checked "mixed" and takes precedence over checked', async () => {
    const el = await fixture('<bb-checkbox indeterminate checked>Tümü</bb-checkbox>');
    expect(el.getAttribute('data-state')).toBe('indeterminate');
    expect(el.getAttribute('aria-checked')).toBe('mixed');
  });

  it('follows the checked property and keeps the state attributes in sync', async () => {
    const el = await fixture('<bb-checkbox>Haber bülteni</bb-checkbox>');
    el.checked = true;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('checked');
    el.checked = false;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('unchecked');
  });

  it('renders the mark and the description slot with their test ids', async () => {
    const el = await fixture(`<bb-checkbox data-testid="news">Haber bülteni
      <span slot="description">Ayda bir e-posta</span></bb-checkbox>`);
    for (const name of ['box', 'mark', 'label', 'description']) {
      expect(el.shadowRoot?.querySelector(`[data-testid="news__${name}"]`)).not.toBeNull();
    }
    expect(part(el, 'mark').tagName.toLowerCase()).toBe('svg');
  });
});

describe('bb-checkbox activation', () => {
  it('toggles on click and dispatches input then change', async () => {
    const el = await fixture('<bb-checkbox>Haber bülteni</bb-checkbox>');
    const order: string[] = [];
    el.addEventListener('input', () => order.push('input'));
    el.addEventListener('change', () => order.push('change'));
    el.click();
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('checked');
    expect(order).toEqual(['input', 'change']);
  });

  it('clears indeterminate on a user toggle and checks the box', async () => {
    const el = await fixture('<bb-checkbox indeterminate>Tümü</bb-checkbox>');
    el.click();
    await el.updateComplete;
    expect(el.indeterminate).toBe(false);
    expect(el.checked).toBe(true);
    expect(el.getAttribute('data-state')).toBe('checked');
  });

  it('does not toggle or dispatch events when disabled', async () => {
    const el = await fixture('<bb-checkbox disabled>Haber bülteni</bb-checkbox>');
    const spy = vi.fn();
    el.addEventListener('change', spy);
    el.click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('marks a disabled checkbox with aria-disabled and removes it from the tab order', async () => {
    const el = await fixture('<bb-checkbox disabled>Haber bülteni</bb-checkbox>');
    expect(el.getAttribute('aria-disabled')).toBe('true');
    expect(el.hasAttribute('tabindex')).toBe(false);
  });

  it('toggles when a label for it is clicked', async () => {
    const host = document.createElement('div');
    host.innerHTML = `<label for="news">Haber bülteni</label>
      <bb-checkbox id="news">Haber bülteni</bb-checkbox>`;
    document.body.append(host);
    const el = host.querySelector<BbCheckbox>('bb-checkbox');
    if (!el) throw new Error('fixture: no bb-checkbox');
    await el.updateComplete;
    host.querySelector('label')?.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
  });
});

describe('bb-checkbox keyboard', () => {
  it('toggles with Space', async () => {
    const el = await fixture('<bb-checkbox>Haber bülteni</bb-checkbox>');
    el.focus();
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('checked');
  });

  it('ignores Space while disabled', async () => {
    const el = await fixture('<bb-checkbox disabled>Haber bülteni</bb-checkbox>');
    el.focus();
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('unchecked');
  });
});

describe('bb-checkbox in a form', () => {
  it('submits the value under its name only while checked', async () => {
    const { form, el } = await formFixture(
      '<bb-checkbox name="news" value="evet">Haber bülteni</bb-checkbox>',
    );
    expect(new FormData(form).has('news')).toBe(false);
    el.click();
    await el.updateComplete;
    expect(new FormData(form).get('news')).toBe('evet');
  });

  it('submits nothing while indeterminate', async () => {
    const { form } = await formFixture(
      '<bb-checkbox name="news" checked indeterminate>Haber bülteni</bb-checkbox>',
    );
    expect(new FormData(form).has('news')).toBe(false);
  });

  it('restores the checked and indeterminate defaults on form reset', async () => {
    const { form, el } = await formFixture(
      '<bb-checkbox name="news" indeterminate>Haber bülteni</bb-checkbox>',
    );
    el.click();
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('checked');
    form.reset();
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('indeterminate');
  });

  it('blocks form validity while required and unchecked', async () => {
    const { form, el } = await formFixture(
      '<bb-checkbox name="terms" required>Kabul et</bb-checkbox>',
    );
    expect(form.checkValidity()).toBe(false);
    el.click();
    await el.updateComplete;
    expect(form.checkValidity()).toBe(true);
  });
});
