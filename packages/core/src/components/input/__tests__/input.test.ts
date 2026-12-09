/**
 * Unit tests for bb-input, run in a real browser by Vitest browser mode.
 *
 * Pattern for the bonbon-add-test skill:
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then `await el.updateComplete` before reading the DOM.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbInput } from '../class.js';
import '../index.js';

/** Mount markup, wait for the first render, and return the typed element. */
async function fixture(markup: string): Promise<BbInput> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbInput>('bb-input');
  if (!el) throw new Error('fixture: no bb-input in markup');
  await el.updateComplete;
  return el;
}

/** Mount a form with the input inside and return both. */
async function formFixture(markup: string): Promise<{ form: HTMLFormElement; el: BbInput }> {
  const form = document.createElement('form');
  form.innerHTML = markup;
  document.body.append(form);
  const el = form.querySelector<BbInput>('bb-input');
  if (!el) throw new Error('fixture: no bb-input in form');
  await el.updateComplete;
  return { form, el };
}

/** The shadow part with the given name (`input`, `clear`, `reveal`, `error`, ...). */
function part(el: BbInput, name: string): Element | null {
  return el.shadowRoot?.querySelector(`[part~="${name}"]`) ?? null;
}

/** The native input inside the shadow root. */
function nativeInput(el: BbInput): HTMLInputElement {
  const node = part(el, 'input');
  if (!(node instanceof HTMLInputElement)) throw new Error('input part not rendered');
  return node;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-input properties', () => {
  it('is a text input by default with an empty value and data-state valid', async () => {
    const el = await fixture('<bb-input label="Ad soyad"></bb-input>');
    expect(nativeInput(el).type).toBe('text');
    expect(el.value).toBe('');
    expect(el.getAttribute('data-state')).toBe('valid');
    expect(el.hasAttribute('data-empty')).toBe(true);
  });

  it('passes type, placeholder, pattern and length limits to the native input', async () => {
    const el = await fixture(
      '<bb-input type="tel" placeholder="Numara" pattern="[0-9]+" minlength="2" maxlength="9"></bb-input>',
    );
    const input = nativeInput(el);
    expect(input.type).toBe('tel');
    expect(input.placeholder).toBe('Numara');
    expect(input.getAttribute('pattern')).toBe('[0-9]+');
    expect(input.minLength).toBe(2);
    expect(input.maxLength).toBe(9);
  });

  it('marks the native input required and mirrors the required attribute', async () => {
    const el = await fixture('<bb-input required></bb-input>');
    expect(nativeInput(el).required).toBe(true);
  });

  it('follows the value property into the native input', async () => {
    const el = await fixture('<bb-input></bb-input>');
    el.value = 'Deniz';
    await el.updateComplete;
    expect(nativeInput(el).value).toBe('Deniz');
    expect(el.hasAttribute('data-empty')).toBe(false);
  });

  it('forwards the autocomplete attribute and defaults passwords to current-password', async () => {
    const name = await fixture('<bb-input autocomplete="given-name"></bb-input>');
    expect(nativeInput(name).getAttribute('autocomplete')).toBe('given-name');
    const password = await fixture('<bb-input type="password"></bb-input>');
    expect(nativeInput(password).getAttribute('autocomplete')).toBe('current-password');
  });

  it('renders the label and description slots with their test ids', async () => {
    const el = await fixture(`<bb-input data-testid="named" label="Kullanıcı adı">
      <span slot="description">Harf ve rakam kullan</span></bb-input>`);
    for (const name of ['label', 'control', 'input', 'description', 'error', 'field']) {
      expect(el.shadowRoot?.querySelector(`[data-testid="named__${name}"]`)).not.toBeNull();
    }
    expect(part(el, 'label')?.textContent?.trim()).toBe('Kullanıcı adı');
  });
});

describe('bb-input validation', () => {
  it('reports valueMissing with the Turkish message when required is empty', async () => {
    const el = await fixture('<bb-input required></bb-input>');
    expect(el.validity?.valueMissing).toBe(true);
    expect(el.validationMessage).toBe('Bu alanı doldurman gerekiyor');
    expect(el.checkValidity()).toBe(false);
  });

  it('reports the same required message in English under lang="en"', async () => {
    const el = await fixture('<div lang="en"><bb-input required></bb-input></div>');
    const input = el.closest('div')?.querySelector('bb-input') as BbInput;
    expect(input.validationMessage).toBe('Please fill in this field');
  });

  it('reports typeMismatch for an email type with an invalid value in Turkish and English', async () => {
    const tr = await fixture('<bb-input type="email" value="deniz"></bb-input>');
    expect(tr.validity?.typeMismatch).toBe(true);
    expect(tr.validationMessage).toBe('Bu alan için geçerli bir değer gir');

    const en = await fixture(
      '<div lang="en"><bb-input type="email" value="deniz"></bb-input></div>',
    );
    const enInput = en.closest('div')?.querySelector('bb-input') as BbInput;
    expect(enInput.validationMessage).toBe('Enter a valid value for this field');
  });

  it('reports patternMismatch when the value does not match the pattern', async () => {
    const el = await fixture('<bb-input pattern="[0-9]{5}" value="12"></bb-input>');
    expect(el.validity?.patternMismatch).toBe(true);
    expect(el.validationMessage).toBe('Değer istenen biçimde değil');
  });

  it('checks minlength and maxlength on a preset value', async () => {
    const short = await fixture('<bb-input minlength="3" value="ab"></bb-input>');
    expect(short.validity?.tooShort).toBe(true);
    expect(short.validationMessage).toBe('Bu değer çok kısa');

    const long = await fixture('<bb-input maxlength="5" value="abcdefgh"></bb-input>');
    expect(long.validity?.tooLong).toBe(true);
    expect(long.validationMessage).toBe('Bu değer çok uzun');
  });

  it('reports the length messages in English under lang="en"', async () => {
    const el = await fixture('<div lang="en"><bb-input minlength="3" value="ab"></bb-input></div>');
    const input = el.closest('div')?.querySelector('bb-input') as BbInput;
    expect(input.validationMessage).toBe('This value is too short');
  });

  it('is valid when the value satisfies every constraint', async () => {
    const el = await fixture(
      '<bb-input required minlength="2" pattern="[a-z]+" value="deniz"></bb-input>',
    );
    expect(el.validity?.valid).toBe(true);
    expect(el.getAttribute('data-state')).toBe('valid');
  });

  it('shows the message inline and marks the field invalid once the user has committed', async () => {
    const el = await fixture('<bb-input label="Zorunlu" required></bb-input>');
    expect(part(el, 'error')?.textContent?.trim()).toBe('');
    el.dispatchEvent(new Event('invalid'));
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('invalid');
    expect(nativeInput(el).getAttribute('aria-invalid')).toBe('true');
    expect(part(el, 'error')?.textContent).toContain('Bu alanı doldurman gerekiyor');
  });

  it('announces the error in a polite live region linked from the input', async () => {
    const el = await fixture('<bb-input required></bb-input>');
    el.dispatchEvent(new Event('invalid'));
    await el.updateComplete;
    const error = part(el, 'error');
    expect(error?.getAttribute('aria-live')).toBe('polite');
    expect(nativeInput(el).getAttribute('aria-errormessage')).toBe(error?.id);
  });

  it('uses the error attribute as a custom error that is shown at once', async () => {
    const el = await fixture('<bb-input error="Bu ad alınmış"></bb-input>');
    expect(el.validity?.customError).toBe(true);
    expect(el.validationMessage).toBe('Bu ad alınmış');
    expect(el.getAttribute('data-state')).toBe('invalid');
    expect(part(el, 'error')?.textContent).toContain('Bu ad alınmış');
  });

  it('clears the inline message once the value is fixed', async () => {
    const el = await fixture('<bb-input required></bb-input>');
    el.dispatchEvent(new Event('invalid'));
    await el.updateComplete;
    el.value = 'Deniz';
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('valid');
    expect(part(el, 'error')?.textContent?.trim()).toBe('');
  });
});

describe('bb-input editing and events', () => {
  it('updates the value on typing and dispatches input', async () => {
    const el = await fixture('<bb-input></bb-input>');
    const spy = vi.fn();
    el.addEventListener('input', spy);
    await userEvent.click(nativeInput(el));
    await userEvent.keyboard('Deniz');
    await el.updateComplete;
    expect(el.value).toBe('Deniz');
    expect(spy).toHaveBeenCalled();
  });

  it('dispatches change from the host once the value is committed', async () => {
    const el = await fixture('<bb-input></bb-input>');
    const spy = vi.fn();
    el.addEventListener('change', spy);
    await userEvent.click(nativeInput(el));
    await userEvent.keyboard('Deniz');
    await userEvent.tab();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('submits the enclosing form on Enter', async () => {
    const { form, el } = await formFixture('<bb-input name="ad" value="Deniz"></bb-input>');
    const submit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submit);
    nativeInput(el).focus();
    await userEvent.keyboard('{Enter}');
    expect(submit).toHaveBeenCalled();
  });
});

describe('bb-input clear button', () => {
  it('is hidden when the field is empty', async () => {
    const el = await fixture('<bb-input clearable></bb-input>');
    expect(part(el, 'clear')).toBeNull();
  });

  it('appears while the field has a value and disappears when it is cleared', async () => {
    const el = await fixture('<bb-input clearable value="Deniz"></bb-input>');
    expect(part(el, 'clear')).not.toBeNull();
    (part(el, 'clear') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(el.value).toBe('');
    expect(part(el, 'clear')).toBeNull();
  });

  it('is absent when the field is readonly or disabled even with a value', async () => {
    const readonly = await fixture('<bb-input clearable readonly value="Salt okunur"></bb-input>');
    expect(part(readonly, 'clear')).toBeNull();
    const disabled = await fixture('<bb-input clearable disabled value="Devre dışı"></bb-input>');
    expect(part(disabled, 'clear')).toBeNull();
  });

  it('is labelled in Turkish and English', async () => {
    const tr = await fixture('<bb-input clearable value="Deniz"></bb-input>');
    expect(part(tr, 'clear')?.getAttribute('aria-label')).toBe('Temizle');
    const en = await fixture('<div lang="en"><bb-input clearable value="Deniz"></bb-input></div>');
    const enInput = en.closest('div')?.querySelector('bb-input') as BbInput;
    expect(part(enInput, 'clear')?.getAttribute('aria-label')).toBe('Clear');
  });

  it('dispatches input, change and bb-clear in that order when pressed', async () => {
    const el = await fixture('<bb-input clearable value="Deniz"></bb-input>');
    const order: string[] = [];
    el.addEventListener('input', () => order.push('input'));
    el.addEventListener('change', () => order.push('change'));
    el.addEventListener('bb-clear', () => order.push('bb-clear'));
    (part(el, 'clear') as HTMLButtonElement).click();
    expect(order).toEqual(['input', 'change', 'bb-clear']);
  });
});

describe('bb-input password reveal', () => {
  it('shows no reveal button unless reveal is set on a password field', async () => {
    const plain = await fixture('<bb-input type="password" value="gizli"></bb-input>');
    expect(part(plain, 'reveal')).toBeNull();
    const text = await fixture('<bb-input reveal value="gizli"></bb-input>');
    expect(part(text, 'reveal')).toBeNull();
  });

  it('switches the native type between password and text and relabels the button', async () => {
    const el = await fixture('<bb-input type="password" reveal value="gizli"></bb-input>');
    expect(nativeInput(el).type).toBe('password');
    const button = part(el, 'reveal') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Parolayı göster');

    button.click();
    await el.updateComplete;
    expect(nativeInput(el).type).toBe('text');
    expect((part(el, 'reveal') as HTMLButtonElement).getAttribute('aria-label')).toBe(
      'Parolayı gizle',
    );

    (part(el, 'reveal') as HTMLButtonElement).click();
    await el.updateComplete;
    expect(nativeInput(el).type).toBe('password');
  });

  it('labels the reveal button in English under lang="en"', async () => {
    const el = await fixture(
      '<div lang="en"><bb-input type="password" reveal value="gizli"></bb-input></div>',
    );
    const input = el.closest('div')?.querySelector('bb-input') as BbInput;
    expect(part(input, 'reveal')?.getAttribute('aria-label')).toBe('Show password');
  });
});

describe('bb-input disabled and readonly', () => {
  it('disables the native input and keeps the value', async () => {
    const el = await fixture('<bb-input disabled value="Devre dışı"></bb-input>');
    expect(nativeInput(el).disabled).toBe(true);
    expect(el.value).toBe('Devre dışı');
    expect(el.getAttribute('data-state')).toBe('valid');
  });

  it('keeps a readonly value that cannot be edited', async () => {
    const el = await fixture('<bb-input readonly value="Salt okunur"></bb-input>');
    expect(nativeInput(el).readOnly).toBe(true);
    await userEvent.click(nativeInput(el));
    await userEvent.keyboard('x');
    expect(el.value).toBe('Salt okunur');
  });
});

describe('bb-input form association', () => {
  it('submits the value under its name in FormData', async () => {
    const { form, el } = await formFixture('<bb-input name="ad" value="Deniz"></bb-input>');
    expect(el.form).toBe(form);
    expect(new FormData(form).get('ad')).toBe('Deniz');
  });

  it('restores the initial value on form reset', async () => {
    const { form, el } = await formFixture('<bb-input name="not" value="Varsayılan"></bb-input>');
    el.value = 'Değişti';
    await el.updateComplete;
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('Varsayılan');
    expect(nativeInput(el).value).toBe('Varsayılan');
  });

  it('clears a typed value on reset when the default is empty', async () => {
    const { form, el } = await formFixture('<bb-input name="ad"></bb-input>');
    await userEvent.click(nativeInput(el));
    await userEvent.keyboard('Deniz');
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe('');
  });
});
