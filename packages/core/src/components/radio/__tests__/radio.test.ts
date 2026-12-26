/**
 * Unit tests for bb-radio and bb-radio-group, run in a real browser by Vitest browser mode.
 *
 * Pattern for the bonbon-add-test skill:
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then `await el.updateComplete` before reading the DOM.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbRadio, BbRadioGroup } from '../class.js';
import '../index.js';

const OPTIONS = `
  <bb-radio value="sms">SMS</bb-radio>
  <bb-radio value="mail">Email</bb-radio>
  <bb-radio value="push">Notification</bb-radio>`;

/** Mount markup, wait for the first render, and return the group. */
async function fixture(markup: string): Promise<BbRadioGroup> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbRadioGroup>('bb-radio-group');
  if (!el) throw new Error('fixture: no bb-radio-group in markup');
  await el.updateComplete;
  for (const radio of el.querySelectorAll('bb-radio')) await radio.updateComplete;
  return el;
}

/** The option whose value attribute is `value`. */
function option(group: BbRadioGroup, value: string): BbRadio {
  const node = group.querySelector<BbRadio>(`bb-radio[value="${value}"]`);
  if (!node) throw new Error(`no radio with value ${value}`);
  return node;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-radio-group properties', () => {
  it('has role radiogroup, vertical orientation and no value by default', async () => {
    const group = await fixture(`<bb-radio-group name="channel">${OPTIONS}</bb-radio-group>`);
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-orientation')).toBe('vertical');
    expect(group.value).toBe('');
    expect(group.hasAttribute('data-value')).toBe(false);
  });

  it('reflects a horizontal orientation to aria-orientation', async () => {
    const group = await fixture(
      `<bb-radio-group orientation="horizontal">${OPTIONS}</bb-radio-group>`,
    );
    expect(group.getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('marks the checked option with data-state and aria-checked', async () => {
    const group = await fixture(`<bb-radio-group value="mail">${OPTIONS}</bb-radio-group>`);
    await group.updateComplete;
    expect(group.getAttribute('data-value')).toBe('mail');
    expect(option(group, 'mail').getAttribute('data-state')).toBe('checked');
    expect(option(group, 'mail').getAttribute('aria-checked')).toBe('true');
    expect(option(group, 'sms').getAttribute('data-state')).toBe('unchecked');
    expect(option(group, 'sms').getAttribute('aria-checked')).toBe('false');
  });

  it('moves the selection when the value property changes', async () => {
    const group = await fixture(`<bb-radio-group value="sms">${OPTIONS}</bb-radio-group>`);
    group.value = 'push';
    await group.updateComplete;
    await option(group, 'push').updateComplete;
    expect(option(group, 'push').getAttribute('data-state')).toBe('checked');
    expect(option(group, 'sms').getAttribute('data-state')).toBe('unchecked');
  });

  it('exposes the label slot with its test id', async () => {
    const group = await fixture(
      `<bb-radio-group data-testid="channel"><span slot="label">Channel</span>${OPTIONS}</bb-radio-group>`,
    );
    expect(group.shadowRoot?.querySelector('[data-testid="channel__label"]')).not.toBeNull();
    expect(group.shadowRoot?.querySelector('[data-testid="channel__items"]')).not.toBeNull();
  });
});

describe('bb-radio-group selection', () => {
  it('selects a radio on click and dispatches input then change', async () => {
    const group = await fixture(`<bb-radio-group>${OPTIONS}</bb-radio-group>`);
    const order: string[] = [];
    group.addEventListener('input', () => order.push('input'));
    group.addEventListener('change', () => order.push('change'));
    option(group, 'mail').click();
    await group.updateComplete;
    expect(group.value).toBe('mail');
    expect(option(group, 'mail').getAttribute('data-state')).toBe('checked');
    expect(order).toEqual(['input', 'change']);
  });

  it('does not dispatch events when the selected radio is clicked again', async () => {
    const group = await fixture(`<bb-radio-group value="mail">${OPTIONS}</bb-radio-group>`);
    const spy = vi.fn();
    group.addEventListener('change', spy);
    option(group, 'mail').click();
    await group.updateComplete;
    expect(spy).not.toHaveBeenCalled();
    expect(group.value).toBe('mail');
  });

  it('does not select a disabled radio', async () => {
    const group = await fixture(`<bb-radio-group>
      <bb-radio value="sms" disabled>SMS</bb-radio>
      <bb-radio value="mail">Email</bb-radio>
    </bb-radio-group>`);
    option(group, 'sms').click();
    await group.updateComplete;
    expect(group.value).toBe('');
  });

  it('selects nothing when the whole group is disabled', async () => {
    const group = await fixture(`<bb-radio-group disabled>${OPTIONS}</bb-radio-group>`);
    expect(group.getAttribute('aria-disabled')).toBe('true');
    option(group, 'mail').click();
    await group.updateComplete;
    expect(group.value).toBe('');
  });

  it('marks every radio disabled when the group is disabled', async () => {
    const group = await fixture(`<bb-radio-group disabled>${OPTIONS}</bb-radio-group>`);
    for (const value of ['sms', 'mail', 'push']) {
      expect(option(group, value).getAttribute('aria-disabled')).toBe('true');
    }
  });
});

describe('bb-radio-group keyboard', () => {
  it('moves and selects with the arrow keys', async () => {
    const group = await fixture(`<bb-radio-group value="sms">${OPTIONS}</bb-radio-group>`);
    option(group, 'sms').focus();
    await userEvent.keyboard('{ArrowDown}');
    await group.updateComplete;
    expect(group.value).toBe('mail');
    expect(option(group, 'mail').matches(':focus')).toBe(true);
    await userEvent.keyboard('{ArrowRight}');
    await group.updateComplete;
    expect(group.value).toBe('push');
  });

  it('wraps from the last radio back to the first', async () => {
    const group = await fixture(`<bb-radio-group value="push">${OPTIONS}</bb-radio-group>`);
    option(group, 'push').focus();
    await userEvent.keyboard('{ArrowDown}');
    await group.updateComplete;
    expect(group.value).toBe('sms');
  });

  it('jumps to the first and last radio with Home and End', async () => {
    const group = await fixture(`<bb-radio-group value="mail">${OPTIONS}</bb-radio-group>`);
    option(group, 'mail').focus();
    await userEvent.keyboard('{End}');
    await group.updateComplete;
    expect(group.value).toBe('push');
    await userEvent.keyboard('{Home}');
    await group.updateComplete;
    expect(group.value).toBe('sms');
  });

  it('skips disabled radios when moving with the arrows', async () => {
    const group = await fixture(`<bb-radio-group value="sms">
      <bb-radio value="sms">SMS</bb-radio>
      <bb-radio value="mail" disabled>Email</bb-radio>
      <bb-radio value="push">Notification</bb-radio>
    </bb-radio-group>`);
    option(group, 'sms').focus();
    await userEvent.keyboard('{ArrowDown}');
    await group.updateComplete;
    expect(group.value).toBe('push');
  });

  it('selects the focused radio with Space', async () => {
    const group = await fixture(`<bb-radio-group>${OPTIONS}</bb-radio-group>`);
    option(group, 'push').focus();
    await userEvent.keyboard(' ');
    await group.updateComplete;
    expect(group.value).toBe('push');
  });

  it('makes only one radio a tab stop at a time', async () => {
    const group = await fixture(`<bb-radio-group value="mail">${OPTIONS}</bb-radio-group>`);
    const stops = [...group.querySelectorAll('bb-radio')].filter(
      (r) => r.getAttribute('tabindex') === '0',
    );
    expect(stops).toHaveLength(1);
    expect(stops[0]?.getAttribute('value')).toBe('mail');
  });
});

describe('bb-radio-group in a form', () => {
  async function formFixture(
    markup: string,
  ): Promise<{ form: HTMLFormElement; group: BbRadioGroup }> {
    const form = document.createElement('form');
    form.innerHTML = markup;
    document.body.append(form);
    const group = form.querySelector<BbRadioGroup>('bb-radio-group');
    if (!group) throw new Error('fixture: no bb-radio-group in form');
    await group.updateComplete;
    return { form, group };
  }

  it('submits the value of the selected radio under its name', async () => {
    const { form, group } = await formFixture(
      `<bb-radio-group name="channel">${OPTIONS}</bb-radio-group>`,
    );
    expect(new FormData(form).has('channel')).toBe(false);
    option(group, 'push').click();
    await group.updateComplete;
    expect(new FormData(form).get('channel')).toBe('push');
  });

  it('restores the initial value on form reset', async () => {
    const { form, group } = await formFixture(
      `<bb-radio-group name="channel" value="sms">${OPTIONS}</bb-radio-group>`,
    );
    option(group, 'mail').click();
    await group.updateComplete;
    form.reset();
    await group.updateComplete;
    expect(group.value).toBe('sms');
  });

  it('blocks form validity while required and no value is selected', async () => {
    const { form, group } = await formFixture(
      `<bb-radio-group name="channel" required>${OPTIONS}</bb-radio-group>`,
    );
    expect(form.checkValidity()).toBe(false);
    option(group, 'sms').click();
    await group.updateComplete;
    expect(form.checkValidity()).toBe(true);
  });
});
