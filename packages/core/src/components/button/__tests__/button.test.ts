/**
 * Unit tests for bb-button, run in a real browser by Vitest browser mode.
 *
 * Pattern for the bonbon-add-test skill:
 * - One `describe` per behaviour group; `it` names describe what the user or the DOM observes.
 * - Render through `fixture()`, then `await el.updateComplete` before reading the DOM.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbButton } from '../class.js';
import '../index.js';

/** Mount markup, wait for the first render, and return the typed element. */
async function fixture(markup: string): Promise<BbButton> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbButton>('bb-button');
  if (!el) throw new Error('fixture: no bb-button in markup');
  await el.updateComplete;
  return el;
}

/** The native control inside the shadow root (`button` or `a`). */
function base(el: BbButton): HTMLButtonElement | HTMLAnchorElement {
  const node = el.shadowRoot?.querySelector<HTMLButtonElement | HTMLAnchorElement>(
    '[part~="base"]',
  );
  if (!node) throw new Error('base part not rendered');
  return node;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-button properties', () => {
  it('reflects variant, size and type to attributes', async () => {
    const el = await fixture('<bb-button variant="danger" size="lg" type="submit">Sil</bb-button>');
    expect(el.getAttribute('variant')).toBe('danger');
    expect(el.getAttribute('size')).toBe('lg');
    expect(el.getAttribute('type')).toBe('submit');
  });

  it('defaults to solid, md and type button', async () => {
    const el = await fixture('<bb-button>Kaydet</bb-button>');
    expect(el.variant).toBe('solid');
    expect(el.size).toBe('md');
    expect(el.type).toBe('button');
    expect(el.getAttribute('data-state')).toBe('idle');
  });

  it('reads pressed="false" as off and a bare pressed attribute as on', async () => {
    const off = await fixture('<bb-button pressed="false">Kapalı</bb-button>');
    expect(off.pressed).toBe(false);
    expect(off.getAttribute('data-pressed')).toBe('off');

    const on = await fixture('<bb-button pressed>Açık</bb-button>');
    expect(on.pressed).toBe(true);
    expect(on.getAttribute('data-pressed')).toBe('on');
  });

  it('leaves pressed unset (null) for a plain button', async () => {
    const el = await fixture('<bb-button>Kaydet</bb-button>');
    expect(el.pressed).toBeNull();
    expect(el.hasAttribute('data-pressed')).toBe(false);
    expect(el.hasAttribute('pressed')).toBe(false);
  });

  it('writes pressed back as "true" or "false" when set as a property', async () => {
    const el = await fixture('<bb-button pressed>Açık</bb-button>');
    el.pressed = false;
    await el.updateComplete;
    expect(el.getAttribute('pressed')).toBe('false');
    expect(el.getAttribute('data-pressed')).toBe('off');
  });
});

describe('bb-button activation', () => {
  it('flips pressed on each click of a toggle button', async () => {
    const el = await fixture('<bb-button pressed="false">Kapalı</bb-button>');
    base(el).click();
    await el.updateComplete;
    expect(el.pressed).toBe(true);
    base(el).click();
    await el.updateComplete;
    expect(el.pressed).toBe(false);
  });

  it('exposes aria-pressed on the native control only for a toggle', async () => {
    const plain = await fixture('<bb-button>Kaydet</bb-button>');
    expect(base(plain).hasAttribute('aria-pressed')).toBe(false);

    const toggle = await fixture('<bb-button pressed="false">Kapalı</bb-button>');
    expect(base(toggle).getAttribute('aria-pressed')).toBe('false');
  });

  it('does not call a consumer click listener while loading', async () => {
    const el = await fixture('<bb-button loading>Kaydediliyor</bb-button>');
    const spy = vi.fn();
    el.addEventListener('click', spy);
    base(el).click();
    expect(spy).not.toHaveBeenCalled();
  });

  it('does not call a consumer click listener while disabled', async () => {
    const el = await fixture('<bb-button disabled>Devre dışı</bb-button>');
    const spy = vi.fn();
    el.addEventListener('click', spy);
    el.click();
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('bb-button keyboard', () => {
  it('activates with Enter', async () => {
    const el = await fixture('<bb-button>Kaydet</bb-button>');
    const spy = vi.fn();
    el.addEventListener('click', spy);
    base(el).focus();
    await userEvent.keyboard('{Enter}');
    expect(spy).toHaveBeenCalledOnce();
  });

  it('activates with Space', async () => {
    const el = await fixture('<bb-button>Kaydet</bb-button>');
    const spy = vi.fn();
    el.addEventListener('click', spy);
    base(el).focus();
    await userEvent.keyboard(' ');
    expect(spy).toHaveBeenCalledOnce();
  });

  it('toggles pressed with Space', async () => {
    const el = await fixture('<bb-button pressed="false">Kapalı</bb-button>');
    base(el).focus();
    await userEvent.keyboard(' ');
    await el.updateComplete;
    expect(el.getAttribute('data-pressed')).toBe('on');
  });
});

describe('bb-button loading and disabled', () => {
  it('sets data-state="loading" and aria-busy="true" while loading', async () => {
    const el = await fixture('<bb-button loading>Kaydediliyor</bb-button>');
    expect(el.getAttribute('data-state')).toBe('loading');
    expect(base(el).getAttribute('aria-busy')).toBe('true');
    expect(base(el).getAttribute('aria-disabled')).toBe('true');
  });

  it('keeps the native control focusable while loading', async () => {
    const el = await fixture('<bb-button loading>Kaydediliyor</bb-button>');
    expect((base(el) as HTMLButtonElement).disabled).toBe(false);
  });

  it('renders the loading dots as the spinner only while loading', async () => {
    const el = await fixture('<bb-button loading>Kaydediliyor</bb-button>');
    const spinner = el.shadowRoot?.querySelector('[part~="spinner"]');
    expect(spinner).not.toBeNull();
    // Presentational inside the button: busy is announced by aria-busy on the base.
    expect(spinner?.getAttribute('aria-hidden')).toBe('true');

    el.loading = false;
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('idle');
    expect(base(el).hasAttribute('aria-busy')).toBe(false);
    expect(el.shadowRoot?.querySelector('[part~="spinner"]')).toBeNull();
  });

  it('disables the native control when disabled', async () => {
    const el = await fixture('<bb-button disabled>Devre dışı</bb-button>');
    expect((base(el) as HTMLButtonElement).disabled).toBe(true);
  });

  it('marks a disabled link inert: no href, role link, aria-disabled', async () => {
    const el = await fixture('<bb-button href="/x" disabled>Bağlantı</bb-button>');
    const link = base(el) as HTMLAnchorElement;
    expect(link.tagName).toBe('A');
    expect(link.hasAttribute('href')).toBe(false);
    expect(link.getAttribute('aria-disabled')).toBe('true');
  });
});

describe('bb-button href', () => {
  it('renders a native link with the href when enabled', async () => {
    const el = await fixture('<bb-button href="/kargo">Siteye git</bb-button>');
    const link = base(el) as HTMLAnchorElement;
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/kargo');
  });

  it('blocks navigation and consumer clicks on a loading link', async () => {
    const el = await fixture('<bb-button href="#gidildi" loading>Siteye git</bb-button>');
    const link = base(el) as HTMLAnchorElement;
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('aria-busy')).toBe('true');
    const spy = vi.fn();
    el.addEventListener('click', spy);
    const before = location.hash;
    link.click();
    expect(spy).not.toHaveBeenCalled();
    expect(location.hash).toBe(before);
  });

  it('exposes the test id on each part', async () => {
    const el = await fixture('<bb-button data-testid="save" loading>Kaydet</bb-button>');
    for (const part of ['base', 'label', 'start', 'end', 'spinner']) {
      expect(el.shadowRoot?.querySelector(`[data-testid="save__${part}"]`)).not.toBeNull();
    }
  });
});

describe('bb-button in a form', () => {
  it('submits the form when type="submit" is activated', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<input name="ad" value="Deniz" />
      <bb-button type="submit" name="intent" value="save">Kaydet</bb-button>`;
    document.body.append(form);
    const el = form.querySelector<BbButton>('bb-button');
    if (!el) throw new Error('no bb-button');
    await el.updateComplete;

    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    base(el).click();
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('sends its name and value with the form only when it is the submitter', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<input name="ad" value="Deniz" />
      <bb-button type="submit" name="intent" value="save">Kaydet</bb-button>`;
    document.body.append(form);
    const el = form.querySelector<BbButton>('bb-button');
    if (!el) throw new Error('no bb-button');
    await el.updateComplete;

    let sent: [string, FormDataEntryValue][] = [];
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      sent = [...new FormData(form).entries()];
    });
    base(el).click();
    expect(sent).toEqual([
      ['ad', 'Deniz'],
      ['intent', 'save'],
    ]);
    // After the submit the value is withdrawn again.
    expect([...new FormData(form).keys()]).toEqual(['ad']);
  });

  it('does not submit the form while loading', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<bb-button type="submit" loading>Gönderiliyor</bb-button>`;
    document.body.append(form);
    const el = form.querySelector<BbButton>('bb-button');
    if (!el) throw new Error('no bb-button');
    await el.updateComplete;

    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);
    base(el).click();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('resets the form fields when type="reset" is activated', async () => {
    const form = document.createElement('form');
    form.innerHTML = `<input name="ad" value="" />
      <bb-button type="reset">Temizle</bb-button>`;
    document.body.append(form);
    const input = form.querySelector('input');
    const el = form.querySelector<BbButton>('bb-button');
    if (!input || !el) throw new Error('fixture incomplete');
    await el.updateComplete;

    input.value = 'Deniz';
    base(el).click();
    expect(input.value).toBe('');
  });
});
