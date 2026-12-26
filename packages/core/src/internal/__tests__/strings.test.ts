/** Texts of an app in its own language. */
import { afterEach, describe, expect, it } from 'vitest';

import '../../components/calendar/index.js';
import '../../components/pagination/index.js';
import { setStrings, translate } from '../i18n.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('setStrings', () => {
  const built = { en: { next: 'Next', more: 'More' } };

  it('goes from the region to the language to English', () => {
    setStrings('xa', { 'bb-x': { next: 'A' } });
    setStrings('xa-YZ', { 'bb-x': { next: 'B' } });
    expect(translate(built, 'xa', 'next', 'bb-x')).toBe('A');
    expect(translate(built, 'xa-yz', 'next', 'bb-x')).toBe('B');
    expect(translate(built, 'xa-QQ', 'next', 'bb-x')).toBe('A');
    expect(translate(built, 'xa', 'more', 'bb-x')).toBe('More');
    expect(translate(built, 'xa', 'next', 'bb-y')).toBe('Next');
    expect(translate(built, 'xa', 'none', 'bb-x')).toBe('none');
  });

  it('has texts for all, and those of one element win', () => {
    setStrings('xb', { '*': { next: 'All', more: 'All' }, 'bb-x': { next: 'One' } });
    setStrings('xb', { 'bb-x': { other: 'Later' } });
    expect(translate(built, 'xb', 'next', 'bb-x')).toBe('One');
    expect(translate(built, 'xb', 'more', 'bb-x')).toBe('All');
    expect(translate(built, 'xb', 'other', 'bb-x')).toBe('Later');
  });

  it('reaches elements that are on the page already, by their language', async () => {
    document.body.innerHTML = `<bb-calendar lang="xc"></bb-calendar><bb-calendar></bb-calendar>`;
    const [own, other] = [...document.querySelectorAll('bb-calendar')];
    await own!.updateComplete;
    setStrings('xc', { 'bb-calendar': { next: 'Weiter' } });
    await own!.updateComplete;
    const labels = (el: Element) =>
      [...el.shadowRoot!.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'));
    expect(labels(own!)).toContain('Weiter');
    expect(labels(other!)).toContain('Next month');
  });
});
