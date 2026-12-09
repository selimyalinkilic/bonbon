/**
 * Unit tests for bb-theme-toggle, run in a real browser by Vitest browser mode.
 *
 * The toggle writes `data-theme` on its target (the root by default), persists the choice to
 * localStorage and a cookie, and announces changes with `bb-theme-change`. Each test clears the
 * page's theme state so the order of tests does not matter.
 */
import { afterEach, describe, expect, it } from 'vitest';

import { themeInitScript } from '../../../theme/theme-init.js';
import type { BbThemeToggle } from '../class.js';
import '../index.js';

async function fixture(markup: string): Promise<BbThemeToggle> {
  const host = document.createElement('div');
  host.lang = 'tr';
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbThemeToggle>('bb-theme-toggle');
  if (!el) throw new Error('fixture: no bb-theme-toggle in markup');
  await el.updateComplete;
  return el;
}

const button = (el: BbThemeToggle): HTMLButtonElement =>
  el.shadowRoot?.querySelector<HTMLButtonElement>('button') as HTMLButtonElement;

const rootTheme = (): string | null => document.documentElement.getAttribute('data-theme');

async function click(el: BbThemeToggle): Promise<void> {
  button(el).click();
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
  document.cookie = 'bb-theme=; path=/; max-age=0';
});

describe('bb-theme-toggle modes', () => {
  it('follows the system mode by default and leaves data-theme off the root', async () => {
    const el = await fixture('<bb-theme-toggle></bb-theme-toggle>');
    expect(el.mode).toBe('system');
    expect(el.getAttribute('data-state')).toBe('system');
    expect(rootTheme()).toBeNull();
  });

  it('switches between light and dark with a two-way cycle and sets data-theme', async () => {
    const el = await fixture('<bb-theme-toggle mode="light"></bb-theme-toggle>');
    expect(rootTheme()).toBe('light');

    await click(el);
    expect(el.mode).toBe('dark');
    expect(el.getAttribute('data-state')).toBe('dark');
    expect(rootTheme()).toBe('dark');

    await click(el);
    expect(el.mode).toBe('light');
    expect(rootTheme()).toBe('light');
  });

  it('three-way cycle passes through system and removes data-theme on it', async () => {
    const el = await fixture('<bb-theme-toggle cycle="three" mode="light"></bb-theme-toggle>');
    await click(el);
    expect(el.mode).toBe('dark');
    await click(el);
    expect(el.mode).toBe('system');
    expect(el.getAttribute('data-state')).toBe('system');
    expect(rootTheme()).toBeNull();
  });

  it('reflects the resolved theme on aria-pressed in the two-way cycle only', async () => {
    const el = await fixture('<bb-theme-toggle mode="dark"></bb-theme-toggle>');
    expect(button(el).getAttribute('aria-pressed')).toBe('true');
    await click(el);
    expect(button(el).getAttribute('aria-pressed')).toBe('false');

    const three = await fixture('<bb-theme-toggle cycle="three" mode="dark"></bb-theme-toggle>');
    expect(button(three).hasAttribute('aria-pressed')).toBe(false);
  });

  it('names the button after the theme it switches to', async () => {
    const el = await fixture('<bb-theme-toggle mode="light"></bb-theme-toggle>');
    expect(button(el).getAttribute('aria-label')).toBe('Koyu tema');
  });
});

describe('bb-theme-toggle persistence', () => {
  it('writes the choice to localStorage and to a cookie', async () => {
    const el = await fixture('<bb-theme-toggle mode="light"></bb-theme-toggle>');
    await click(el);
    expect(localStorage.getItem('bb-theme')).toBe('dark');
    expect(document.cookie).toContain('bb-theme=dark');
  });

  it('starts from the stored choice when the target has no theme yet', async () => {
    localStorage.setItem('bb-theme', 'dark');
    const el = await fixture('<bb-theme-toggle></bb-theme-toggle>');
    expect(el.mode).toBe('dark');
    expect(rootTheme()).toBe('dark');
  });

  it('prefers the target value set by theme-init over the stored choice', async () => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('bb-theme', 'dark');
    const el = await fixture('<bb-theme-toggle></bb-theme-toggle>');
    expect(el.mode).toBe('light');
  });

  it('storage-key="" keeps the choice for this page only', async () => {
    const el = await fixture('<bb-theme-toggle mode="light" storage-key=""></bb-theme-toggle>');
    await click(el);
    expect(rootTheme()).toBe('dark');
    expect(localStorage.getItem('bb-theme')).toBeNull();
    expect(document.cookie).not.toContain('bb-theme=');
  });

  it('theme-init applies a stored theme to the root without the component', () => {
    localStorage.setItem('bb-theme', 'dark');
    // The inline script is what runs in <head> before first paint.
    new Function(themeInitScript)();
    expect(rootTheme()).toBe('dark');
  });
});

describe('bb-theme-toggle events', () => {
  it('emits bb-theme-change with the mode and the resolved theme, bubbling and composed', async () => {
    const el = await fixture('<bb-theme-toggle mode="light"></bb-theme-toggle>');
    const received: Event[] = [];
    el.addEventListener('bb-theme-change', (event) => received.push(event));

    await click(el);
    expect(received).toHaveLength(1);
    const event = received[0] as CustomEvent<{ mode: string; resolved: string }>;
    expect(event.bubbles).toBe(true);
    expect(event.composed).toBe(true);
    expect(event.detail).toEqual({ mode: 'dark', resolved: 'dark' });
  });

  it('does not emit when the mode is set to the value it already has', async () => {
    const el = await fixture('<bb-theme-toggle mode="light"></bb-theme-toggle>');
    const received: Event[] = [];
    el.addEventListener('bb-theme-change', (event) => received.push(event));
    el.mode = 'light';
    await el.updateComplete;
    expect(received).toHaveLength(0);
  });
});
