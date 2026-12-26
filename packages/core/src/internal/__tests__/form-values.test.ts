/**
 * What a form reports while `input` and `change` are being handled. Native controls already hold
 * the new value at that moment, so a `FormData` read or a validity check in a handler must see it.
 */
import { afterEach, describe, expect, it } from 'vitest';

import '../../components/checkbox/index.js';
import '../../components/combobox/index.js';
import '../../components/input/index.js';
import '../../components/radio/index.js';
import '../../components/segmented/index.js';
import '../../components/select/index.js';
import '../../components/switch/index.js';

afterEach(() => document.body.replaceChildren());

const click = (selector: string) => (form: HTMLFormElement) =>
  form.querySelector<HTMLElement>(selector)!.click();

const cases: {
  name: string;
  markup: string;
  act: (form: HTMLFormElement) => void;
  value: string;
}[] = [
  {
    name: 'bb-checkbox',
    markup: '<bb-checkbox name="x" value="on" required>A</bb-checkbox>',
    act: click('bb-checkbox'),
    value: 'on',
  },
  {
    name: 'bb-switch',
    markup: '<bb-switch name="x" value="on" required>A</bb-switch>',
    act: click('bb-switch'),
    value: 'on',
  },
  {
    name: 'bb-radio-group',
    markup: `<bb-radio-group name="x" required>
      <bb-radio value="a">A</bb-radio><bb-radio value="b">B</bb-radio></bb-radio-group>`,
    act: click('[value="b"]'),
    value: 'b',
  },
  {
    name: 'bb-segmented',
    markup: `<bb-segmented name="x" required>
      <bb-segment value="a">A</bb-segment><bb-segment value="b">B</bb-segment></bb-segmented>`,
    act: click('[value="b"]'),
    value: 'b',
  },
  {
    name: 'bb-select',
    markup: `<bb-select name="x" label="X" required>
      <bb-option value="a">A</bb-option><bb-option value="b">B</bb-option></bb-select>`,
    act: click('[value="b"]'),
    value: 'b',
  },
  {
    name: 'bb-combobox',
    markup: `<bb-combobox name="x" label="X" required>
      <bb-option value="a">A</bb-option><bb-option value="b">B</bb-option></bb-combobox>`,
    act: click('[value="b"]'),
    value: 'b',
  },
  {
    name: 'bb-input',
    markup: '<bb-input name="x" label="X" required></bb-input>',
    act: (form) => {
      const input = form.querySelector('bb-input')!.shadowRoot!.querySelector('input')!;
      input.value = 'new';
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    },
    value: 'new',
  },
];

async function mount(markup: string): Promise<HTMLFormElement> {
  const form = document.createElement('form');
  form.innerHTML = markup;
  document.body.append(form);
  await (form.firstElementChild as HTMLElement & { updateComplete: Promise<unknown> })
    .updateComplete;
  return form;
}

describe('the form is up to date while events are handled', () => {
  for (const { name, markup, act, value } of cases) {
    it(name, async () => {
      const form = await mount(markup);
      const seen: unknown[] = [];
      for (const type of ['input', 'change']) {
        form.addEventListener(type, () =>
          seen.push([type, new FormData(form).get('x'), form.checkValidity()]),
        );
      }
      act(form);
      expect(seen).toEqual([
        ['input', value, true],
        ['change', value, true],
      ]);
    });
  }

  it('bb-input reports the empty value when it is cleared', async () => {
    const form = await mount('<bb-input name="x" label="X" value="old" clearable></bb-input>');
    const seen: unknown[] = [];
    form.addEventListener('input', () => seen.push(new FormData(form).get('x')));
    form
      .querySelector('bb-input')!
      .shadowRoot!.querySelector<HTMLElement>('[part~="clear"]')!
      .click();
    expect(seen).toEqual(['']);
  });
});
