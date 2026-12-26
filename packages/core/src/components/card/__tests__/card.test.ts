/**
 * Unit tests for bb-card, run in a real browser by Vitest browser mode.
 *
 * Pattern for the bonbon-add-test skill: one `describe` per behaviour group, `it` names the
 * observed behaviour, internals reached only through the stable `part` attribute.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BbCard } from '../class.js';
import '../index.js';

/** Mount markup, wait for the first render, and return the typed element. */
async function fixture(markup: string): Promise<BbCard> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbCard>('bb-card');
  if (!el) throw new Error('fixture: no bb-card in markup');
  await el.updateComplete;
  return el;
}

/** A node inside the shadow root, found by its `part`. */
function part(el: BbCard, name: string): HTMLElement {
  const node = el.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  if (!node) throw new Error(`part ${name} not rendered`);
  return node;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('bb-card properties', () => {
  it('defaults to a static card with rest elevation', async () => {
    const el = await fixture('<bb-card><h3 slot="heading">Shipping</h3></bb-card>');
    expect(el.interactive).toBe(false);
    expect(el.elevation).toBe('rest');
    expect(el.getAttribute('elevation')).toBe('rest');
    expect(el.getAttribute('data-state')).toBe('idle');
    expect(el.shadowRoot?.querySelector('[part~="link"]')).toBeNull();
  });

  it('reflects interactive and elevation to attributes', async () => {
    const el = await fixture('<bb-card><h3 slot="heading">Shipping</h3></bb-card>');
    el.interactive = true;
    el.elevation = 'flat';
    await el.updateComplete;
    expect(el.hasAttribute('interactive')).toBe(true);
    expect(el.getAttribute('elevation')).toBe('flat');
  });
});

describe('bb-card block link', () => {
  it('renders one native link around the heading when href is set', async () => {
    const el = await fixture(
      '<bb-card href="/pages/card.html#detail"><h3 slot="heading">Read in detail</h3></bb-card>',
    );
    const link = part(el, 'link');
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/pages/card.html#detail');
    expect(link.querySelector('slot[name="heading"]')).not.toBeNull();
  });

  it('reflects href to an attribute, which the card styles use for the hover lift', async () => {
    const el = await fixture(
      '<bb-card href="/pages/card.html#detail"><h3 slot="heading">Read in detail</h3></bb-card>',
    );
    expect(el.href).toBe('/pages/card.html#detail');
    expect(el.getAttribute('href')).toBe('/pages/card.html#detail');
  });

  it('has exactly one focusable stop in its own tree when href is set', async () => {
    const el = await fixture(
      '<bb-card href="/pages/card.html#detail"><h3 slot="heading">Read in detail</h3></bb-card>',
    );
    const focusable = el.shadowRoot?.querySelectorAll(
      'a, button, input, select, textarea, [tabindex]',
    );
    expect(focusable?.length).toBe(1);
    expect(el.hasAttribute('tabindex')).toBe(false);
  });

  it('follows the link on a click that reaches the link', async () => {
    const el = await fixture(
      '<bb-card href="/pages/card.html#detail"><h3 slot="heading">Read in detail</h3></bb-card>',
    );
    const spy = vi.fn((event: Event) => event.preventDefault());
    part(el, 'link').addEventListener('click', spy);
    part(el, 'link').click();
    expect(spy).toHaveBeenCalledOnce();
  });

  it('renders no link without href and leaves the slotted link to the consumer', async () => {
    const el = await fixture(
      '<bb-card><a slot="heading" href="/pages/card.html#detail">Direct link</a></bb-card>',
    );
    expect(el.shadowRoot?.querySelector('[part~="link"]')).toBeNull();
    expect(el.querySelector('a[slot="heading"]')).not.toBeNull();
  });
});

describe('bb-card optional parts', () => {
  it('hides the media part until something is slotted into it', async () => {
    const el = await fixture('<bb-card><h3 slot="heading">Shipping</h3></bb-card>');
    expect(part(el, 'media').hasAttribute('hidden')).toBe(true);
    const art = document.createElement('svg');
    art.setAttribute('slot', 'media');
    el.append(art);
    await vi.waitFor(() => expect(part(el, 'media').hasAttribute('hidden')).toBe(false));
  });

  it('hides the footer part when no footer is slotted', async () => {
    const el = await fixture('<bb-card><h3 slot="heading">Shipping</h3></bb-card>');
    expect(part(el, 'footer').hasAttribute('hidden')).toBe(true);
  });

  it('shows the footer part when an action is slotted into it', async () => {
    const el = await fixture(
      '<bb-card><h3 slot="heading">Shipping</h3><button slot="footer" type="button">Track</button></bb-card>',
    );
    await vi.waitFor(() => expect(part(el, 'footer').hasAttribute('hidden')).toBe(false));
  });

  it('keeps a footer button outside the block link', async () => {
    const el = await fixture(
      '<bb-card href="/pages/card.html#detail"><h3 slot="heading">Shipping</h3><button slot="footer" type="button">Like</button></bb-card>',
    );
    const linkSpy = vi.fn((event: Event) => event.preventDefault());
    part(el, 'link').addEventListener('click', linkSpy);
    el.querySelector<HTMLButtonElement>('button[slot="footer"]')!.click();
    expect(linkSpy).not.toHaveBeenCalled();
  });
});
