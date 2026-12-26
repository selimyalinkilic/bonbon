/**
 * Unit tests for bb-switch, run in a real browser by Vitest browser mode.
 *
 * Pattern for the bonbon-add-test skill:
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then `await el.updateComplete` before reading the DOM.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbSwitch } from '../class.js';
import '../index.js';

/** Mount markup, wait for the first render, and return the typed element. */
async function fixture(markup: string): Promise<BbSwitch> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbSwitch>('bb-switch');
  if (!el) throw new Error('fixture: no bb-switch in markup');
  await el.updateComplete;
  return el;
}

/** Mount a form with the switch inside and return both. */
async function formFixture(switchMarkup: string): Promise<{ form: HTMLFormElement; el: BbSwitch }> {
  const form = document.createElement('form');
  form.innerHTML = switchMarkup;
  document.body.append(form);
  const el = form.querySelector<BbSwitch>('bb-switch');
  if (!el) throw new Error('fixture: no bb-switch in form');
  await el.updateComplete;
  return { form, el };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-switch properties', () => {
  it('is off by default with role switch and aria-checked false', async () => {
    const el = await fixture('<bb-switch>Notifications</bb-switch>');
    expect(el.checked).toBe(false);
    expect(el.getAttribute('data-state')).toBe('off');
    expect(el.getAttribute('role')).toBe('switch');
    expect(el.getAttribute('aria-checked')).toBe('false');
  });

  it('is on when the checked attribute is present', async () => {
    const el = await fixture('<bb-switch checked>Notifications</bb-switch>');
    expect(el.getAttribute('data-state')).toBe('on');
    expect(el.getAttribute('aria-checked')).toBe('true');
    expect(el.hasAttribute('data-checked')).toBe(false);
  });

  it('follows the checked property and keeps the state attributes in sync', async () => {
    const el = await fixture('<bb-switch>Notifications</bb-switch>');
    el.checked = true;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('on');
    expect(el.getAttribute('aria-checked')).toBe('true');
    el.checked = false;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('off');
    expect(el.getAttribute('aria-checked')).toBe('false');
  });

  it('keeps an author-given role', async () => {
    const el = await fixture('<bb-switch role="menuitemcheckbox">Notifications</bb-switch>');
    expect(el.getAttribute('role')).toBe('menuitemcheckbox');
  });

  it('marks a disabled switch with aria-disabled and removes it from the tab order', async () => {
    const el = await fixture('<bb-switch disabled>Notifications</bb-switch>');
    expect(el.getAttribute('aria-disabled')).toBe('true');
    expect(el.hasAttribute('tabindex')).toBe(false);
  });
});

describe('bb-switch activation', () => {
  it('toggles on click and dispatches input then change', async () => {
    const el = await fixture('<bb-switch>Notifications</bb-switch>');
    const order: string[] = [];
    el.addEventListener('input', () => order.push('input'));
    el.addEventListener('change', () => order.push('change'));
    el.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(el.getAttribute('data-state')).toBe('on');
    expect(order).toEqual(['input', 'change']);
  });

  it('turns back off on a second click', async () => {
    const el = await fixture('<bb-switch checked>Notifications</bb-switch>');
    el.click();
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('off');
  });

  it('does not toggle or dispatch events when disabled', async () => {
    const el = await fixture('<bb-switch disabled>Notifications</bb-switch>');
    const spy = vi.fn();
    el.addEventListener('change', spy);
    el.click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('toggles when a label for it is clicked', async () => {
    const host = document.createElement('div');
    host.innerHTML = `<label for="notify">Notifications</label>
      <bb-switch id="notify">Notifications</bb-switch>`;
    document.body.append(host);
    const el = host.querySelector<BbSwitch>('bb-switch');
    if (!el) throw new Error('fixture: no bb-switch');
    await el.updateComplete;
    host.querySelector('label')?.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
  });
});

describe('bb-switch keyboard', () => {
  it('toggles with Space', async () => {
    const el = await fixture('<bb-switch>Notifications</bb-switch>');
    el.focus();
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('on');
  });

  it('toggles with Enter', async () => {
    const el = await fixture('<bb-switch>Notifications</bb-switch>');
    el.focus();
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('on');
  });

  it('ignores Space and Enter while disabled', async () => {
    // A disabled switch has no tab stop, so the keys are sent to the host directly.
    const el = await fixture('<bb-switch disabled>Notifications</bb-switch>');
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('off');
  });
});

describe('bb-switch in a form', () => {
  it('submits the value under its name while on', async () => {
    const { form, el } = await formFixture(
      '<bb-switch name="notify" value="yes">Notifications</bb-switch>',
    );
    expect(new FormData(form).has('notify')).toBe(false);
    el.click();
    await el.updateComplete;
    expect(new FormData(form).get('notify')).toBe('yes');
  });

  it('submits the default value "on" when no value is given', async () => {
    const { form } = await formFixture(
      '<bb-switch name="notify" checked>Notifications</bb-switch>',
    );
    expect(new FormData(form).get('notify')).toBe('on');
  });

  it('restores its initial state on form reset', async () => {
    const { form, el } = await formFixture(
      '<bb-switch name="notify" checked>Notifications</bb-switch>',
    );
    el.click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
    form.reset();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(el.getAttribute('data-state')).toBe('on');
  });

  it('blocks form validity while required and off', async () => {
    const { form, el } = await formFixture('<bb-switch name="terms" required>Accept</bb-switch>');
    expect(form.checkValidity()).toBe(false);
    el.click();
    await el.updateComplete;
    expect(form.checkValidity()).toBe(true);
  });
});
