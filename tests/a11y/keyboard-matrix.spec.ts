/**
 * Keyboard matrix (T-51): one test for every key row of every `<name>.a11y.ts`, pressed on real
 * markup. A key added to a contract without a check here (or the other way round) fails.
 */
import { expect, test, type Page } from '@playwright/test';

import { setMotion } from '../../packages/testing/src/main.js';

interface Matrix {
  html: string;
  /** Id of the element that takes focus before the key is pressed. */
  start: string;
  keys: Record<string, (page: Page) => Promise<void>>;
}

const press = (page: Page, key: string) => page.keyboard.press(key);

/** Id of the focused element; `#id > part` when the focus is inside its shadow root. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const host = document.activeElement;
    const inner = host?.shadowRoot?.activeElement;
    return `${host?.id ?? ''}${inner ? ` > ${inner.getAttribute('part') ?? inner.localName}` : ''}`;
  });
const expectFocus = (page: Page, id: string | RegExp) =>
  id instanceof RegExp
    ? expect.poll(() => focused(page)).toMatch(id)
    : expect.poll(async () => (await focused(page)).split(' > ')[0]).toBe(id);
const prop = (page: Page, id: string, name: string) =>
  page.evaluate(
    ([i, n]) => (document.getElementById(i!) as unknown as Record<string, unknown>)[n!],
    [id, name],
  );
const expectProp = (page: Page, id: string, name: string, value: unknown) =>
  expect.poll(() => prop(page, id, name)).toBe(value);
const clicks = (page: Page) => page.evaluate(() => Number(document.body.dataset['clicks'] ?? 0));
const around = (html: string) =>
  `<button id="before">Before</button>${html}<button id="after">After</button>`;

/** Arrow keys of a one-of-many widget: focus and value move together. */
const moves = (id: string, key: string, value: string | number) => async (page: Page) => {
  await press(page, key);
  await expectProp(page, id, 'value', value);
};
/** Tab enters on the checked item and leaves in one stop. */
const oneStop = (inside: string) => async (page: Page) => {
  await page.locator('#before').focus();
  await press(page, 'Tab');
  await expectFocus(page, inside);
  await press(page, 'Tab');
  await expectFocus(page, 'after');
};
const toggles =
  (id: string, name: string, key: string, from: unknown, to: unknown) => async (page: Page) => {
    await expectProp(page, id, name, from);
    await press(page, key);
    await expectProp(page, id, name, to);
  };

const cardAt = (page: Page, column: string, index: number) =>
  expect
    .poll(() =>
      page.evaluate(
        (id) => [...document.getElementById(id)!.children].findIndex((c) => c.id === 'two'),
        column,
      ),
    )
    .toBe(index);
/** Name of the focused button inside a column. */
const boardFocus = (page: Page) =>
  page.evaluate(() =>
    document.activeElement?.shadowRoot?.activeElement?.getAttribute('aria-label'),
  );

/** A WAV file with nothing to hear, as long as it is said. */
const silence = (seconds: number) => {
  const size = seconds * 8000;
  const file = Buffer.alloc(44 + size, 128);
  file.write('RIFF', 0);
  file.writeUInt32LE(36 + size, 4);
  file.write('WAVEfmt ', 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(1, 22);
  file.writeUInt32LE(8000, 24);
  file.writeUInt32LE(8000, 28);
  file.writeUInt16LE(1, 32);
  file.writeUInt16LE(8, 34);
  file.write('data', 36);
  file.writeUInt32LE(size, 40);
  return `data:audio/wav;base64,${file.toString('base64')}`;
};
const expectSoundAt = (page: Page, seconds: number) =>
  expect
    .poll(() => page.locator('#sound').evaluate((el) => (el as HTMLAudioElement).currentTime))
    .toBeCloseTo(seconds, 1);
/** The focus on the position, which stands at that second. */
const soundAt = async (page: Page, seconds: number) => {
  await expect(page.getByRole('slider', { name: 'Position' })).toBeEnabled();
  await page.locator('#sound').evaluate((el, to) => {
    (el as HTMLAudioElement).currentTime = to;
  }, seconds);
  await page.getByRole('slider', { name: 'Position' }).focus();
};

const radios = `<bb-radio-group id="g" value="b"><span slot="label">Size</span>
  <bb-radio id="a" value="a">A</bb-radio><bb-radio id="b" value="b">B</bb-radio><bb-radio id="c" value="c">C</bb-radio></bb-radio-group>`;
const segments = `<bb-segmented id="g" value="b" aria-label="View">
  <bb-segment id="a" value="a">A</bb-segment><bb-segment id="b" value="b">B</bb-segment><bb-segment id="c" value="c">C</bb-segment></bb-segmented>`;
const tabs = (activation: string) => `<bb-tabs id="g" value="b" activation="${activation}">
  <bb-tab id="a" value="a">A</bb-tab><bb-tab id="b" value="b">B</bb-tab><bb-tab id="c" value="c">C</bb-tab>
  <bb-tab-panel id="pa" value="a">Panel A</bb-tab-panel><bb-tab-panel id="pb" value="b">Panel B</bb-tab-panel><bb-tab-panel id="pc" value="c">Panel C</bb-tab-panel></bb-tabs>`;
const manual = async (page: Page) => {
  await page.locator('#g').evaluate((el) => el.setAttribute('activation', 'manual'));
};
const arrows = (space: string): Matrix['keys'] => ({
  ArrowRight: moves('g', 'ArrowRight', 'c'),
  ArrowLeft: moves('g', 'ArrowLeft', 'a'),
  ArrowDown: moves('g', 'ArrowDown', 'c'),
  ArrowUp: moves('g', 'ArrowUp', 'a'),
  Home: moves('g', 'Home', 'a'),
  End: moves('g', 'End', 'c'),
  Space: async (page) => {
    await page
      .locator('#g')
      .evaluate((el) => ((el as HTMLElement & { value: unknown }).value = null));
    await page.locator(`#${space}`).focus();
    await press(page, 'Space');
    await expectProp(page, 'g', 'value', space);
  },
  Tab: oneStop('b'),
});

const expectExpanded = (page: Page, open: boolean) =>
  expect(page.locator('#s').getByRole('combobox')).toHaveAttribute('aria-expanded', String(open));
const openSelect = async (page: Page) => {
  await press(page, 'ArrowDown');
  await expectExpanded(page, true);
};
const pick = (key: string) => async (page: Page) => {
  await openSelect(page);
  await press(page, 'End');
  await press(page, key);
  await expectProp(page, 's', 'value', 'denizli');
  await expectExpanded(page, false);
};
const textFile = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from('x') });
const fileKey = (key: string) => async (page: Page) => {
  const picker = page.waitForEvent('filechooser');
  await press(page, key);
  await (await picker).setFiles([textFile('a.txt')]);
  await page.locator('#g').getByRole('button', { name: 'Remove a.txt' }).focus();
  await press(page, key);
  await expect(page.locator('#g').getByRole('listitem')).toHaveCount(0);
};
const submits = async (page: Page) => {
  await page.locator('#f').evaluate((form) =>
    form.addEventListener(
      'submit',
      (event) => {
        event.preventDefault();
        document.body.dataset['sent'] = 'yes';
      },
      { once: true },
    ),
  );
  await page.locator('#f').evaluate((form: HTMLFormElement) => (form.noValidate = true));
  await press(page, 'Enter');
  await expect(page.locator('body')).toHaveAttribute('data-sent', 'yes');
};
const openCountries = async (page: Page, key: string) => {
  await page
    .locator('#i')
    .getByRole('button', { name: /Country code/ })
    .focus();
  await press(page, key);
  await expect.poll(() => focused(page)).toBe('i > search');
};
const closesAlert = (key: string) => async (page: Page) => {
  await page.locator('#x').getByRole('button', { name: 'Close' }).focus();
  await press(page, key);
  await expect(page.locator('#x')).toBeHidden();
};
const removesChip = (key: string) => async (page: Page) => {
  await page
    .locator('#x')
    .evaluate((el) => el.addEventListener('bb-remove', () => el.remove(), { once: true }));
  await press(page, key);
  await expect(page.locator('#x')).toHaveCount(0);
};
const closeButton = (key: string) => async (page: Page) => {
  await page.locator('#d').getByRole('button', { name: /close/i }).focus();
  await press(page, key);
  await expectProp(page, 'd', 'open', false);
};
const toastAction = (key: string) => async (page: Page) => {
  await page.locator('#t').getByRole('button', { name: /close/i }).focus();
  await press(page, key);
  await expect(page.locator('#t')).toHaveCount(0);
};

const matrix: Record<string, Matrix> = {
  accordion: {
    html: around(
      `<bb-accordion><bb-accordion-item id="x"><span slot="summary">One</span><p>1</p></bb-accordion-item><bb-accordion-item id="y"><span slot="summary">Two</span><p>2</p></bb-accordion-item></bb-accordion>`,
    ),
    start: 'x',
    keys: {
      Enter: toggles('x', 'open', 'Enter', false, true),
      Space: toggles('x', 'open', 'Space', false, true),
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, 'y');
        await press(page, 'Tab');
        await expectFocus(page, 'after');
      },
    },
  },
  alert: {
    html: '<bb-alert id="x" closable>Hello</bb-alert>',
    start: '',
    keys: { Enter: closesAlert('Enter'), Space: closesAlert('Space') },
  },
  avatar: { html: '<bb-avatar id="x" name="Ada"></bb-avatar>', start: '', keys: {} },
  chip: {
    html: '<bb-chip id="x" removable>Tea</bb-chip>',
    start: 'x',
    keys: {
      Enter: removesChip('Enter'),
      Space: removesChip('Space'),
      Delete: removesChip('Delete'),
    },
  },
  divider: { html: '<bb-divider id="x"></bb-divider>', start: '', keys: {} },
  kbd: { html: '<bb-kbd id="x" keys="Mod+K"></bb-kbd>', start: '', keys: {} },
  skeleton: { html: '<bb-skeleton id="x"></bb-skeleton>', start: '', keys: {} },
  'masked-input': {
    html: '<form id="f"><bb-masked-input id="i" label="Card"></bb-masked-input></form>',
    start: 'i',
    keys: {
      'Printable characters': async (page) => {
        await page.keyboard.type('42x424');
        await expectProp(page, 'i', 'value', '42424');
        await expect(page.locator('#i').getByRole('textbox')).toHaveValue('4242 4');
      },
      Backspace: async (page) => {
        await page.keyboard.type('42424');
        await press(page, 'ArrowLeft');
        await press(page, 'Backspace');
        await expectProp(page, 'i', 'value', '4244');
      },
      Enter: submits,
    },
  },
  'password-input': {
    html: '<form id="f"><bb-password-input id="i" label="Password" value="abc"></bb-password-input></form>',
    start: 'i',
    keys: {
      Enter: submits,
      Tab: async (page) => {
        await press(page, 'Tab');
        await expect.poll(() => focused(page)).toBe('i > reveal');
      },
      Space: async (page) => {
        await press(page, 'Tab');
        await press(page, 'Space');
        await expect(page.locator('#i input')).toHaveAttribute('type', 'text');
      },
    },
  },
  'pin-input': {
    html: '<form id="f"><bb-pin-input id="i" label="Code" length="4"></bb-pin-input></form>',
    start: 'i',
    keys: {
      'Printable characters': async (page) => {
        await page.keyboard.type('1a2');
        await expectProp(page, 'i', 'value', '12');
      },
      Backspace: async (page) => {
        await page.keyboard.type('123');
        await press(page, 'ArrowLeft');
        await press(page, 'Backspace');
        await expectProp(page, 'i', 'value', '12');
      },
      Enter: submits,
    },
  },
  'phone-input': {
    html: '<form id="f"><bb-phone-input id="i" label="Phone" countries="TR DE NL"></bb-phone-input></form>',
    start: 'i',
    keys: {
      'Printable characters': async (page) => {
        await page.locator('#i input').focus();
        await page.keyboard.type('532x1');
        await expectProp(page, 'i', 'value', '+905321');
      },
      Space: async (page) => {
        await openCountries(page, 'Space');
      },
      ArrowDown: async (page) => {
        await openCountries(page, 'ArrowDown');
        await press(page, 'ArrowDown');
        await press(page, 'Enter');
        await expectProp(page, 'i', 'country', 'DE');
      },
      ArrowUp: async (page) => {
        await openCountries(page, 'ArrowDown');
        await press(page, 'ArrowDown');
        await press(page, 'ArrowDown');
        await press(page, 'ArrowUp');
        await press(page, 'Enter');
        await expectProp(page, 'i', 'country', 'DE');
      },
      Enter: async (page) => {
        await page.locator('#i input').focus();
        await submits(page);
      },
      Escape: async (page) => {
        await openCountries(page, 'Space');
        await press(page, 'Escape');
        await expect.poll(() => focused(page)).toBe('i > country');
      },
    },
  },
  'country-select': {
    html: '<bb-country-select id="i" label="Country" countries="TR DE NL"></bb-country-select>',
    start: 'i',
    keys: {
      'Printable characters': async (page) => {
        await page.keyboard.type('germ');
        await expect(page.locator('#i bb-option:visible')).toHaveText(/Germany/);
      },
      ArrowDown: async (page) => {
        await press(page, 'ArrowDown');
        await press(page, 'ArrowDown');
        await press(page, 'Enter');
        await expectProp(page, 'i', 'value', 'DE');
      },
      Enter: async (page) => {
        await press(page, 'ArrowDown');
        await press(page, 'Enter');
        await expectProp(page, 'i', 'value', 'TR');
      },
      Escape: async (page) => {
        await page.keyboard.type('germ');
        await press(page, 'Escape');
        await expect(page.locator('#i').getByRole('combobox')).toHaveValue('');
      },
    },
  },
  'tag-input': {
    html: '<form id="f"><bb-tag-input id="i" label="Tags" value="tea,cocoa"></bb-tag-input></form>',
    start: 'i',
    keys: {
      Enter: async (page) => {
        await page.locator('#i input').focus();
        await page.keyboard.type('milk');
        await press(page, 'Enter');
        await expectProp(page, 'i', 'value', 'tea,cocoa,milk');
        await submits(page);
      },
      'Printable characters': async (page) => {
        await page.locator('#i input').focus();
        await page.keyboard.type('milk,');
        await expectProp(page, 'i', 'value', 'tea,cocoa,milk');
      },
      Backspace: async (page) => {
        await page.locator('#i input').focus();
        await press(page, 'Backspace');
        await expectProp(page, 'i', 'value', 'tea');
      },
      Delete: async (page) => {
        await page.locator('#i').getByRole('button', { name: 'Remove tea' }).focus();
        await press(page, 'Delete');
        await expectProp(page, 'i', 'value', 'cocoa');
      },
    },
  },
  pagination: {
    html: '<bb-pagination id="x" page="2" total="5"></bb-pagination>',
    start: '',
    keys: {
      Tab: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'Previous page' }).focus();
        await press(page, 'Tab');
        await expect(page.locator('#x').getByRole('button', { name: 'Page 1' })).toBeFocused();
      },
      Enter: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'Page 4' }).focus();
        await press(page, 'Enter');
        await expectProp(page, 'x', 'page', 4);
      },
      Space: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'Next page' }).focus();
        await press(page, 'Space');
        await expectProp(page, 'x', 'page', 3);
      },
    },
  },
  breadcrumbs: {
    html: '<bb-breadcrumbs id="x" max="2"><a id="a" href="#a">A</a><a id="b" href="#b">B</a><a id="c" href="#c">C</a></bb-breadcrumbs>',
    start: 'a',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expect(page.locator('#x').getByRole('button')).toBeFocused();
        await press(page, 'Tab');
        await expectFocus(page, 'c');
      },
      Enter: async (page) => {
        await press(page, 'Tab');
        await press(page, 'Enter');
        await expectFocus(page, 'b');
      },
    },
  },
  stepper: {
    html: '<bb-stepper id="x" step="3" navigable="done"><bb-step>A</bb-step><bb-step>B</bb-step><bb-step>C</bb-step></bb-stepper>',
    start: '',
    keys: {
      Tab: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'A' }).focus();
        await press(page, 'Tab');
        await expect(page.locator('#x').getByRole('button', { name: 'B' })).toBeFocused();
      },
      Enter: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'B' }).focus();
        await press(page, 'Enter');
        await expectProp(page, 'x', 'step', 2);
      },
      Space: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'A' }).focus();
        await press(page, 'Space');
        await expectProp(page, 'x', 'step', 1);
      },
    },
  },
  celebrate: { html: '<bb-celebrate id="x">Hi</bb-celebrate>', start: '', keys: {} },
  calendar: {
    html: '<bb-calendar id="x" value="2026-12-17" week-start="1"></bb-calendar>',
    start: '',
    keys: Object.fromEntries(
      Object.entries({
        ArrowRight: '2026-12-18',
        ArrowLeft: '2026-12-16',
        ArrowDown: '2026-12-24',
        ArrowUp: '2026-12-10',
        Home: '2026-12-14',
        End: '2026-12-20',
        PageDown: '2027-01-17',
        PageUp: '2026-11-17',
        Tab: '2026-12-17',
        Enter: '2026-12-17',
        Space: '2026-12-17',
      }).map(([key, day]) => [
        key,
        async (page: Page) => {
          const at = (iso: string) => page.locator(`#x [data-day="${iso}"]`);
          if (key === 'Tab') {
            await page.locator('#x').getByRole('button', { name: 'Next month' }).focus();
            await press(page, 'Tab');
          } else if (key === 'Enter' || key === 'Space') {
            await at('2026-12-17').focus();
            await press(page, 'ArrowRight');
            await press(page, key);
            await expectProp(page, 'x', 'value', '2026-12-18');
            return;
          } else {
            await at('2026-12-17').focus();
            await press(page, key);
          }
          await expect(at(day)).toBeFocused();
        },
      ]),
    ),
  },
  'date-picker': {
    html: '<form id="f"><bb-date-picker id="x" label="Day" value="2026-12-17"></bb-date-picker></form>',
    start: 'x',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expect(page.locator('#x').getByRole('button')).toBeFocused();
      },
      ArrowDown: async (page) => {
        await press(page, 'Alt+ArrowDown');
        await expect(page.locator('#x [data-day="2026-12-17"]')).toBeFocused();
      },
      Enter: async (page) => {
        await page.locator('#x').getByRole('button').focus();
        await press(page, 'Enter');
        await expect(page.locator('#x').getByRole('dialog')).toBeVisible();
      },
      Escape: async (page) => {
        await press(page, 'Alt+ArrowDown');
        await expect(page.locator('#x [data-day="2026-12-17"]')).toBeFocused();
        await press(page, 'Escape');
        await expect(page.locator('#x').getByRole('dialog')).toBeHidden();
        await expect(page.locator('#x').getByRole('button')).toBeFocused();
      },
    },
  },
  'color-picker': {
    html: '<form id="f"><bb-color-picker id="x" label="Color" value="#ff0000"></bb-color-picker></form>',
    start: 'x',
    keys: Object.fromEntries(
      ['Tab', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Enter', 'Escape'].map((key) => [
        key,
        async (page: Page) => {
          const x = page.locator('#x');
          const open = x.getByRole('button', { name: 'Choose a color' });
          const area = x.getByRole('slider').first();
          await open.focus();
          await press(page, 'Enter');
          await expect(area).toBeFocused();
          if (key === 'Escape') {
            await press(page, key);
            await expect(open).toBeFocused();
          } else if (key === 'Tab') {
            await press(page, key);
            await expect(x.getByRole('slider').last()).toBeFocused();
          } else if (key.startsWith('Arrow')) {
            // From a corner only two ways lead on.
            if (key === 'ArrowRight') await press(page, 'ArrowLeft');
            if (key === 'ArrowUp') await press(page, 'ArrowDown');
            await press(page, key);
            const back = key === 'ArrowRight' || key === 'ArrowUp';
            const value = { ArrowLeft: '#ff0303', ArrowDown: '#fc0000' }[key] ?? '#ff0000';
            await expectProp(page, 'x', 'value', back ? '#ff0000' : value);
          }
        },
      ]),
    ),
  },
  rating: {
    html: '<bb-rating id="x" value="3"></bb-rating>',
    start: 'x',
    keys: {
      Tab: async (page) => {
        await expect(page.locator('#x').getByRole('radio', { name: '3 stars' })).toBeFocused();
      },
      ArrowRight: async (page) => {
        await press(page, 'ArrowRight');
        await expectProp(page, 'x', 'value', 4);
      },
      ArrowLeft: async (page) => {
        await press(page, 'ArrowLeft');
        await expectProp(page, 'x', 'value', 2);
      },
      Space: async (page) => {
        await page
          .locator('#x')
          .evaluate((el) => ((el as HTMLElement & { value: number }).value = 0));
        await page.locator('#x').getByRole('radio').first().focus();
        await press(page, 'Space');
        await expectProp(page, 'x', 'value', 1);
      },
    },
  },
  sticker: { html: '<bb-sticker id="x">New</bb-sticker>', start: '', keys: {} },
  marquee: {
    html: '<div data-motion="soft"><bb-marquee id="x"><span>A</span></bb-marquee></div>',
    start: '',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expect(page.locator('#x').getByRole('button')).toBeFocused();
      },
      Enter: async (page) => {
        await page.locator('#x').getByRole('button').focus();
        await press(page, 'Enter');
        await expectProp(page, 'x', 'paused', true);
      },
      Space: async (page) => {
        await page.locator('#x').getByRole('button').focus();
        await press(page, 'Space');
        await expectProp(page, 'x', 'paused', true);
      },
    },
  },
  toolbar: {
    html: '<bb-toolbar id="x" label="X"><bb-button id="a">A</bb-button><bb-button id="b">B</bb-button><bb-button id="c">C</bb-button></bb-toolbar><button id="y">Y</button>',
    start: 'a',
    keys: {
      Tab: async (page) => {
        await press(page, 'ArrowRight');
        await press(page, 'Tab');
        await expectFocus(page, 'y');
        await press(page, 'Shift+Tab');
        await expectFocus(page, 'b');
      },
      ArrowRight: async (page) => {
        await press(page, 'ArrowRight');
        await expectFocus(page, 'b');
      },
      ArrowLeft: async (page) => {
        await press(page, 'ArrowLeft');
        await expectFocus(page, 'c');
      },
      Home: async (page) => {
        await press(page, 'ArrowRight');
        await press(page, 'Home');
        await expectFocus(page, 'a');
      },
      End: async (page) => {
        await press(page, 'End');
        await expectFocus(page, 'c');
      },
    },
  },
  carousel: {
    html: '<bb-carousel id="x"><p>A</p><p>B</p><p>C</p></bb-carousel>',
    start: '',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expect(page.locator('#x [part="track"]')).toBeFocused();
      },
      ArrowRight: async (page) => {
        await page.locator('#x [part="track"]').focus();
        await press(page, 'ArrowRight');
        await expectProp(page, 'x', 'index', 1);
      },
      ArrowLeft: async (page) => {
        await page.locator('#x [part="track"]').focus();
        await press(page, 'ArrowRight');
        await press(page, 'ArrowLeft');
        await expectProp(page, 'x', 'index', 0);
      },
      Enter: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'Go to slide 3' }).focus();
        await press(page, 'Enter');
        await expectProp(page, 'x', 'index', 2);
      },
    },
  },
  command: {
    html: '<button id="y">Y</button><bb-command id="x"><button value="a">Alpha</button><button value="b">Beta</button></bb-command>',
    start: 'y',
    keys: Object.fromEntries(
      ['Control+K', 'ArrowDown', 'ArrowUp', 'Enter', 'Escape'].map((key) => [
        key,
        async (page: Page) => {
          const chosen = page.locator('#x').locator('[role="option"][aria-selected="true"]');
          await press(page, 'Control+k');
          await expect(page.locator('#x').getByRole('combobox')).toBeFocused();
          await expect(chosen).toHaveText('Alpha');
          if (key === 'Control+K') {
            await press(page, 'Control+k');
            await expectFocus(page, 'y');
            return;
          }
          await press(page, key);
          if (key.startsWith('Arrow')) await expect(chosen).toHaveText('Beta');
          else {
            await expectProp(page, 'x', 'open', false);
            await expectFocus(page, 'y');
          }
        },
      ]),
    ),
  },
  tree: {
    html: '<bb-tree id="x" label="X"><bb-tree-item id="a" label="Apple" expanded><bb-tree-item id="b" label="Bean"></bb-tree-item></bb-tree-item><bb-tree-item id="c" label="Corn"></bb-tree-item></bb-tree><button id="y">Y</button>',
    start: '',
    keys: Object.fromEntries(
      Object.entries({
        Tab: ['a', 'y'],
        ArrowDown: ['a', 'b'],
        ArrowUp: ['c', 'b'],
        ArrowRight: ['a', 'b'],
        ArrowLeft: ['b', 'a'],
        Home: ['c', 'a'],
        End: ['a', 'c'],
        Enter: ['c', 'c'],
        Space: ['c', 'c'],
        'Printable characters': ['a', 'c'],
      }).map(([key, [from, to]]) => [
        key,
        async (page: Page) => {
          await page.locator(`#${from}`).evaluate((el) => el.focus());
          await press(page, key === 'Printable characters' ? 'c' : key);
          await expectFocus(page, to!);
          if (key === 'Enter' || key === 'Space') await expectProp(page, 'x', 'value', 'Corn');
        },
      ]),
    ),
  },
  sortable: {
    html: '<bb-sortable id="x"><div id="a">A</div><div id="b">B</div><div id="c">C</div></bb-sortable>',
    start: '',
    keys: Object.fromEntries(
      Object.entries({
        Tab: 'abc',
        Space: 'bac',
        Enter: 'bac',
        ArrowDown: 'bac',
        ArrowUp: 'acb',
        Escape: 'abc',
      }).map(([key, order]) => [
        key,
        async (page: Page) => {
          const x = page.locator('#x');
          const from = key === 'ArrowUp' ? 'C' : 'A';
          await x.getByRole('button', { name: `Move ${from}` }).focus();
          if (key === 'Tab') {
            await press(page, 'Tab');
            await expect(x.getByRole('button', { name: 'Move B' })).toBeFocused();
          } else {
            const grab = key === 'Enter' ? 'Enter' : 'Space';
            await press(page, grab);
            await press(page, key === 'ArrowUp' ? 'ArrowUp' : 'ArrowDown');
            await press(page, key === 'Escape' ? 'Escape' : grab);
            await expect(x.getByRole('button', { name: `Move ${from}` })).toBeFocused();
          }
          await expect
            .poll(() => x.evaluate((el) => [...el.children].map((child) => child.id).join('')))
            .toBe(order);
        },
      ]),
    ),
  },
  table: {
    html: `<bb-table id="x" selectable columns='[{"key":"n","label":"N","sortable":true}]' rows='[{"id":"b","n":"B"},{"id":"a","n":"A"}]'></bb-table>`,
    start: '',
    keys: {
      Tab: async (page) => {
        await page.locator('#x').getByRole('checkbox').first().focus();
        await press(page, 'Tab');
        await expect(page.locator('#x').getByRole('button', { name: 'N' })).toBeFocused();
      },
      Enter: async (page) => {
        await page.locator('#x').getByRole('button', { name: 'N' }).focus();
        for (const direction of ['ascending', 'descending', 'none']) {
          await press(page, 'Enter');
          await expect(page.locator('#x').getByRole('columnheader').last()).toHaveAttribute(
            'aria-sort',
            direction,
          );
        }
      },
      Space: async (page) => {
        await page.locator('#x').getByRole('checkbox').last().focus();
        await press(page, 'Space');
        await expect(page.locator('#x')).toHaveJSProperty('selected', ['a']);
      },
    },
  },
  'copy-button': {
    html: '<bb-copy-button id="x" value="abc"></bb-copy-button>',
    start: 'x',
    keys: {
      Tab: async (page) => {
        await expect(page.locator('#x')).toBeFocused();
      },
      Enter: async (page) => {
        await press(page, 'Enter');
        await expect(page.locator('#x')).not.toHaveAttribute('data-state', 'idle');
      },
      Space: async (page) => {
        await press(page, 'Space');
        await expect(page.locator('#x')).not.toHaveAttribute('data-state', 'idle');
      },
    },
  },
  'download-button': {
    html: '<bb-download-button id="x" href="/none.pdf"></bb-download-button>',
    start: 'x',
    keys: {
      Tab: async (page) => {
        await expect(page.locator('#x')).toBeFocused();
      },
      Enter: async (page) => {
        await press(page, 'Enter');
        await expect(page.locator('#x')).not.toHaveAttribute('data-state', 'idle');
      },
      Space: async (page) => {
        await press(page, 'Space');
        await expect(page.locator('#x')).not.toHaveAttribute('data-state', 'idle');
      },
    },
  },
  'context-menu': {
    html: around(
      `<bb-context-menu id="m" label="File"><p id="t" slot="area" tabindex="0">plan.pdf</p><bb-menu-item id="a">Open</bb-menu-item><bb-menu-item id="b">Delete</bb-menu-item></bb-context-menu>`,
    ),
    start: 't',
    keys: Object.fromEntries(
      ['Shift+F10', 'ArrowDown', 'ArrowUp', 'Enter', 'Escape'].map((key) => [
        key,
        async (page: Page) => {
          // The key itself belongs to the system (macOS has none); this is the event it sends.
          await page.locator('#t').dispatchEvent('contextmenu', { button: 0 });
          await expectFocus(page, 'a');
          if (key === 'Shift+F10') return;
          await press(page, key);
          if (key.startsWith('Arrow')) return expectFocus(page, 'b');
          await expectProp(page, 'm', 'open', false);
          return expectFocus(page, 't');
        },
      ]),
    ),
  },
  tour: {
    html: `<button id="opener">Open</button><p id="part">Part</p><bb-tour id="d"><bb-tour-step heading="One">First</bb-tour-step><bb-tour-step heading="Two" target="#part">Second</bb-tour-step></bb-tour>`,
    start: 'opener',
    keys: {
      Enter: async (page) => {
        await expectFocus(page, 'd');
        await press(page, 'Enter');
        await expectProp(page, 'd', 'step', 2);
      },
      Space: async (page) => {
        await expectFocus(page, 'd');
        await press(page, 'Space');
        await expectProp(page, 'd', 'step', 2);
      },
      ArrowRight: async (page) => {
        await press(page, 'ArrowRight');
        await expectProp(page, 'd', 'step', 2);
        // The arrows stop at the last step instead of ending the tour.
        await press(page, 'ArrowRight');
        await expectProp(page, 'd', 'open', true);
      },
      ArrowLeft: async (page) => {
        await press(page, 'ArrowRight');
        await expectProp(page, 'd', 'step', 2);
        await press(page, 'ArrowLeft');
        await expectProp(page, 'd', 'step', 1);
      },
      Escape: async (page) => {
        await press(page, 'Escape');
        await expectProp(page, 'd', 'open', false);
        await expectFocus(page, 'opener');
      },
      Tab: async (page) => {
        for (let i = 0; i < 6; i++) {
          await press(page, 'Tab');
          expect(await focused(page)).not.toMatch(/^opener/);
        }
      },
      'Shift+Tab': async (page) => {
        for (let i = 0; i < 6; i++) {
          await press(page, 'Shift+Tab');
          expect(await focused(page)).not.toMatch(/^opener/);
        }
      },
    },
  },
  board: {
    html: `<bb-board id="x" label="Work"><bb-board-column id="a" heading="A"><p>One</p><p id="two">Two</p><p>Three</p></bb-board-column><bb-board-column id="b" heading="B"><p>Four</p><p>Five</p></bb-board-column></bb-board>`,
    start: '',
    keys: Object.fromEntries(
      Object.entries({
        Tab: async (page) => {
          await press(page, 'Tab');
          await expect.poll(() => boardFocus(page)).toBe('Move Three');
        },
        Space: async (page) => {
          await press(page, 'Space');
          await press(page, 'ArrowDown');
          await press(page, 'Space');
          await cardAt(page, 'a', 2);
        },
        Enter: async (page) => {
          await press(page, 'Enter');
          await press(page, 'ArrowDown');
          await press(page, 'Enter');
          await cardAt(page, 'a', 2);
        },
        ArrowDown: async (page) => {
          await press(page, 'Space');
          await press(page, 'ArrowDown');
          await press(page, 'Space');
          await cardAt(page, 'a', 2);
        },
        ArrowUp: async (page) => {
          await press(page, 'Space');
          await press(page, 'ArrowUp');
          await press(page, 'Space');
          await cardAt(page, 'a', 0);
        },
        ArrowRight: async (page) => {
          await press(page, 'Space');
          await press(page, 'ArrowRight');
          await press(page, 'Space');
          await cardAt(page, 'b', 1);
        },
        ArrowLeft: async (page) => {
          await press(page, 'Space');
          await press(page, 'ArrowRight');
          await press(page, 'ArrowLeft');
          await press(page, 'Space');
          await cardAt(page, 'a', 1);
        },
        Escape: async (page) => {
          await press(page, 'Space');
          await press(page, 'ArrowRight');
          await press(page, 'Escape');
          await cardAt(page, 'a', 1);
        },
      } as Matrix['keys']).map(([key, check]) => [
        key,
        async (page: Page) => {
          await page.getByRole('button', { name: 'Move Two' }).focus();
          await check(page);
        },
      ]),
    ),
  },
  audio: {
    html: around(
      `<bb-audio id="x" label="Tone"><audio id="sound" controls src="${silence(10)}"></audio></bb-audio>`,
    ),
    start: '',
    keys: {
      Tab: async (page) => {
        await page.locator('#before').focus();
        await press(page, 'Tab');
        await expect.poll(() => focused(page)).toBe('x > play');
        await press(page, 'Tab');
        await expect.poll(() => focused(page)).toBe('x > input');
      },
      Enter: async (page) => {
        await page.getByRole('button', { name: 'Play' }).focus();
        await press(page, 'Enter');
        await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
      },
      Space: async (page) => {
        await page.getByRole('button', { name: 'Play' }).focus();
        await press(page, 'Space');
        await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
      },
      ArrowRight: async (page) => {
        await soundAt(page, 1);
        await press(page, 'ArrowRight');
        await expectSoundAt(page, 6);
      },
      ArrowLeft: async (page) => {
        await soundAt(page, 7);
        await press(page, 'ArrowLeft');
        await expectSoundAt(page, 2);
      },
      Home: async (page) => {
        await soundAt(page, 7);
        await press(page, 'Home');
        await expectSoundAt(page, 0);
      },
      End: async (page) => {
        await soundAt(page, 1);
        await press(page, 'End');
        await expectSoundAt(page, 10);
      },
    },
  },
  'hover-card': {
    html: around(
      `<bb-hover-card id="h"><a id="t" slot="trigger" href="#there">Maya</a><button id="a">Follow</button></bb-hover-card>`,
    ),
    start: 'before',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectProp(page, 'h', 'open', true);
        await press(page, 'Tab');
        await expectFocus(page, 'a');
        await expectProp(page, 'h', 'open', true);
        await press(page, 'Tab');
        await expectFocus(page, 'after');
        await expectProp(page, 'h', 'open', false);
      },
      Escape: async (page) => {
        await press(page, 'Tab');
        await press(page, 'Tab');
        await expectFocus(page, 'a');
        await press(page, 'Escape');
        await expectProp(page, 'h', 'open', false);
        await expectFocus(page, 't');
      },
      Enter: async (page) => {
        await press(page, 'Tab');
        await press(page, 'Enter');
        await expect(page).toHaveURL(/#there$/);
      },
    },
  },
  signature: {
    html: '<bb-signature id="x"></bb-signature>',
    start: 'x',
    keys: {
      Tab: async (page) => {
        await page.locator('#x').getByRole('textbox').focus();
        await press(page, 'Tab');
        await expect(page.getByRole('button', { name: 'Undo' })).toBeFocused();
        await press(page, 'Tab');
        await expect(page.getByRole('button', { name: 'Clear' })).toBeFocused();
      },
      Enter: async (page) => {
        await page.locator('#x').getByRole('textbox').fill('Maya');
        await page.getByRole('button', { name: 'Clear' }).focus();
        await press(page, 'Enter');
        await expectProp(page, 'x', 'value', '');
        await expect(page.getByRole('button', { name: 'Clear' })).toBeFocused();
      },
      Space: async (page) => {
        await page.locator('#x').getByRole('textbox').fill('Maya');
        await page.getByRole('button', { name: 'Clear' }).focus();
        await press(page, 'Space');
        await expectProp(page, 'x', 'value', '');
        await expect(page.getByRole('button', { name: 'Clear' })).toBeFocused();
      },
    },
  },
  countdown: { html: `<bb-countdown id="x" seconds="90"></bb-countdown>`, start: '', keys: {} },
  code: {
    html: `<bb-code id="x" style="inline-size:8rem" value="const cups = 'a very long line of code';"></bb-code>`,
    start: '',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expect(page.getByRole('group', { name: 'Code' })).toBeFocused();
        await press(page, 'Tab');
        await expect(page.getByRole('button', { name: 'Copy' })).toBeFocused();
      },
      ArrowRight: async (page) => {
        const box = page.getByRole('group', { name: 'Code' });
        await box.focus();
        await press(page, 'ArrowRight');
        await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      },
    },
  },
  'qr-code': { html: `<bb-qr-code id="x" value="a"></bb-qr-code>`, start: '', keys: {} },
  timeline: {
    html: `<bb-timeline id="x" label="Order"><bb-timeline-item heading="Placed"></bb-timeline-item></bb-timeline>`,
    start: '',
    keys: {},
  },
  stat: { html: `<bb-stat id="x" label="Orders" value="12"></bb-stat>`, start: '', keys: {} },
  'chat-bubble': {
    html: `<bb-chat-bubble id="x" name="Maya">Hello</bb-chat-bubble>`,
    start: '',
    keys: {},
  },
  indicator: {
    html: `<bb-indicator id="x" count="3"><span>Inbox</span></bb-indicator>`,
    start: '',
    keys: {},
  },
  list: {
    html: around(
      `<bb-list label="Settings"><bb-list-item id="a" href="#a">Profile</bb-list-item><bb-list-item id="b" href="#b">Messages</bb-list-item></bb-list>`,
    ),
    start: 'a',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, 'b');
      },
      Enter: async (page) => {
        await press(page, 'Enter');
        await expect(page).toHaveURL(/#a$/);
      },
    },
  },
  footer: {
    html: '<bb-footer><bb-footer-group label="Shop"><a id="a" href="#a">Coffee</a><a id="b" href="#b">Cups</a></bb-footer-group></bb-footer>',
    start: 'a',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, 'b');
      },
    },
  },
  scrollspy: {
    html: '<bb-scrollspy><a id="a" href="#one">One</a><a id="b" href="#two">Two</a></bb-scrollspy><h2 id="one">One</h2><h2 id="two">Two</h2>',
    start: 'a',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, 'b');
      },
      Enter: async (page) => {
        await press(page, 'Enter');
        await expect(page).toHaveURL(/#one$/);
      },
    },
  },
  navbar: {
    html: '<div style="inline-size:20rem"><bb-navbar id="m"><a id="a" href="#a">Coffee</a><a id="b" href="#b">Cups</a></bb-navbar></div>',
    start: 'm',
    keys: Object.fromEntries(
      ['Tab', 'Enter', 'Space', 'Escape'].map((key) => [
        key,
        async (page: Page) => {
          const toggle = page.locator('#m').getByRole('button', { name: 'Menu' });
          await toggle.focus();
          await press(page, key === 'Enter' ? 'Enter' : 'Space');
          await expectProp(page, 'm', 'open', true);
          if (key === 'Enter' || key === 'Space') return;
          await press(page, 'Tab');
          await expectFocus(page, 'a');
          if (key === 'Tab') return;
          await press(page, 'Escape');
          await expectProp(page, 'm', 'open', false);
          await expect(toggle).toBeFocused();
        },
      ]),
    ),
  },
  compare: {
    html: '<bb-compare id="x" value="50"><p slot="before">A</p><p slot="after">B</p></bb-compare>',
    start: 'x',
    keys: Object.fromEntries(
      Object.entries({ ArrowRight: 51, ArrowLeft: 49, Home: 0, End: 100 }).map(([key, to]) => [
        key,
        async (page: Page) => {
          await press(page, key);
          await expectProp(page, 'x', 'value', to);
        },
      ]),
    ),
  },
  'range-slider': {
    html: '<bb-range-slider id="x" label="Price" value="20/80"></bb-range-slider>',
    start: 'x',
    keys: {
      ...Object.fromEntries(
        Object.entries({
          ArrowRight: '21/80',
          ArrowUp: '21/80',
          ArrowLeft: '19/80',
          ArrowDown: '19/80',
          Home: '0/80',
          End: '80/80',
        }).map(([key, to]) => [
          key,
          async (page: Page) => {
            await press(page, key);
            await expectProp(page, 'x', 'value', to);
          },
        ]),
      ),
      Tab: async (page) => {
        await press(page, 'Tab');
        await expect(page.locator('#x').getByRole('slider', { name: 'Highest' })).toBeFocused();
      },
    },
  },
  'empty-state': {
    html: '<bb-empty-state id="x" heading="No recipes yet">Save one.</bb-empty-state>',
    start: 'x',
    keys: {},
  },
  'field-group': {
    html: '<bb-field-group id="x" label="Address"><bb-input label="City"></bb-input></bb-field-group>',
    start: 'x',
    keys: {},
  },
  sidebar: {
    html: around(
      `<bb-sidebar id="m" label="Shop" collapsible><bb-sidebar-item id="a" href="#a">Orders</bb-sidebar-item><bb-sidebar-item id="b" href="#b">Customers</bb-sidebar-item></bb-sidebar>`,
    ),
    start: 'a',
    keys: Object.fromEntries(
      ['Tab', 'Enter', 'Space', 'Escape'].map((key) => [
        key,
        async (page: Page) => {
          const side = page.locator('#m');
          const fold = side.getByRole('button', { name: 'Toggle the sidebar' });
          if (key === 'Tab') {
            await press(page, key);
            await expectFocus(page, 'b');
            await press(page, key);
            await expect(fold).toBeFocused();
          } else if (key === 'Escape') {
            await page.setViewportSize({ width: 390, height: 800 });
            await expect(side).toHaveAttribute('data-narrow', '');
            await side.evaluate((el: HTMLElement & { show(): void }) => el.show());
            await expect(side.getByRole('dialog')).toBeVisible();
            await press(page, key);
            await expectProp(page, 'm', 'open', false);
          } else {
            await fold.focus();
            await press(page, key);
            await expectProp(page, 'm', 'collapsed', true);
          }
        },
      ]),
    ),
  },
  'time-picker': {
    html: '<form id="f"><bb-time-picker id="x" label="Start" value="09:30" hours="24"></bb-time-picker></form>',
    start: 'x',
    keys: Object.fromEntries(
      ['Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Enter', 'Escape'].map((key) => [
        key,
        async (page: Page) => {
          const x = page.locator('#x');
          const open = x.getByRole('button');
          const hours = x.getByRole('listbox', { name: 'Hours' });
          const minutes = x.getByRole('listbox', { name: 'Minutes' });
          if (key === 'Tab') {
            await press(page, key);
            return expect(open).toBeFocused();
          }
          await press(page, 'Alt+ArrowDown');
          await expect(hours).toBeFocused();
          if (key === 'ArrowLeft') await press(page, 'ArrowRight');
          await press(page, key);
          if (key === 'ArrowDown') return expectProp(page, 'x', 'value', '10:30');
          if (key === 'ArrowUp') return expectProp(page, 'x', 'value', '08:30');
          if (key === 'ArrowRight') return expect(minutes).toBeFocused();
          if (key === 'ArrowLeft') return expect(hours).toBeFocused();
          return expect(open).toBeFocused();
        },
      ]),
    ),
  },
  badge: { html: '<bb-badge id="x">New</bb-badge>', start: '', keys: {} },
  button: {
    html: '<bb-button id="x">Save</bb-button>',
    start: 'x',
    keys: {
      Enter: async (page) => {
        await press(page, 'Enter');
        await expect.poll(() => clicks(page)).toBe(1);
      },
      Space: async (page) => {
        await page.keyboard.down('Space');
        expect(await clicks(page)).toBe(0);
        await page.keyboard.up('Space');
        await expect.poll(() => clicks(page)).toBe(1);
      },
    },
  },
  card: {
    html: around(
      `<bb-card id="x" href="#target"><h3 slot="heading">Read</h3><p>Text</p><button slot="footer" id="like">Like</button></bb-card>`,
    ),
    start: 'before',
    keys: {
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, 'x');
        await press(page, 'Tab');
        await expectFocus(page, 'like');
        await press(page, 'Tab');
        await expectFocus(page, 'after');
      },
      Enter: async (page) => {
        await press(page, 'Tab');
        await press(page, 'Enter');
        await expect(page).toHaveURL(/#target$/);
      },
    },
  },
  checkbox: {
    html: '<bb-checkbox id="x">Agree</bb-checkbox>',
    start: 'x',
    keys: { Space: toggles('x', 'checked', 'Space', false, true) },
  },
  dialog: {
    html: `<button id="opener">Open</button><bb-dialog id="d"><span slot="heading">Title</span><button id="in">In</button></bb-dialog>`,
    start: 'opener',
    keys: {
      Escape: async (page) => {
        await press(page, 'Escape');
        await expectProp(page, 'd', 'open', false);
        await expectFocus(page, 'opener');
      },
      Tab: async (page) => {
        for (let i = 0; i < 6; i++) {
          await press(page, 'Tab');
          expect(await focused(page)).not.toMatch(/^opener/);
        }
      },
      'Shift+Tab': async (page) => {
        for (let i = 0; i < 6; i++) {
          await press(page, 'Shift+Tab');
          expect(await focused(page)).not.toMatch(/^opener/);
        }
      },
      Enter: closeButton('Enter'),
      Space: closeButton('Space'),
    },
  },
  drawer: {
    html: `<button id="opener">Open</button><bb-drawer id="d"><span slot="heading">Title</span><button id="in">In</button></bb-drawer>`,
    start: 'opener',
    keys: {
      Escape: async (page) => {
        await press(page, 'Escape');
        await expectProp(page, 'd', 'open', false);
        await expectFocus(page, 'opener');
      },
      Tab: async (page) => {
        for (let i = 0; i < 6; i++) {
          await press(page, 'Tab');
          expect(await focused(page)).not.toMatch(/^opener/);
        }
      },
      'Shift+Tab': async (page) => {
        for (let i = 0; i < 6; i++) {
          await press(page, 'Shift+Tab');
          expect(await focused(page)).not.toMatch(/^opener/);
        }
      },
      Enter: closeButton('Enter'),
      Space: closeButton('Space'),
    },
  },
  icon: { html: '<bb-icon id="x" name="check"></bb-icon>', start: '', keys: {} },
  input: {
    html: `<form id="f"><bb-input id="x" label="Name" name="n" clearable value="abc"></bb-input></form>`,
    start: 'x',
    keys: {
      Enter: async (page) => {
        await page.locator('#f').evaluate((form) =>
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            document.body.dataset['sent'] = 'yes';
          }),
        );
        await press(page, 'Enter');
        await expect(page.locator('body')).toHaveAttribute('data-sent', 'yes');
      },
      Tab: async (page) => {
        const field = await focused(page);
        await press(page, 'Tab');
        await expectFocus(page, /^x > /);
        expect(await focused(page)).not.toBe(field);
      },
      Space: async (page) => {
        await press(page, 'Tab');
        await press(page, 'Space');
        await expectProp(page, 'x', 'value', '');
      },
      Escape: async (page) => {
        await page.locator('#x').evaluate((el) => el.setAttribute('type', 'search'));
        await press(page, 'Escape');
        await expectProp(page, 'x', 'value', '');
      },
    },
  },
  'loading-dots': { html: '<bb-loading-dots id="x"></bb-loading-dots>', start: '', keys: {} },
  menu: {
    html: around(
      `<bb-menu id="m"><bb-button id="t" slot="trigger">File</bb-button><bb-menu-item id="a" type="checkbox">Autosave</bb-menu-item><bb-menu-item id="b">Copy</bb-menu-item><bb-menu-item id="c">Delete</bb-menu-item></bb-menu>`,
    ),
    start: 't',
    keys: {
      ArrowDown: async (page) => {
        await press(page, 'ArrowDown');
        await expectFocus(page, 'a');
        await press(page, 'ArrowDown');
        await expectFocus(page, 'b');
      },
      ArrowUp: async (page) => {
        await press(page, 'ArrowUp');
        await expectFocus(page, 'c');
        await press(page, 'ArrowUp');
        await expectFocus(page, 'b');
      },
      Home: async (page) => {
        await press(page, 'ArrowUp');
        await expectFocus(page, 'c');
        await press(page, 'Home');
        await expectFocus(page, 'a');
      },
      End: async (page) => {
        await press(page, 'ArrowDown');
        await expectFocus(page, 'a');
        await press(page, 'End');
        await expectFocus(page, 'c');
      },
      Enter: async (page) => {
        await press(page, 'Enter');
        await expectFocus(page, 'a');
        await press(page, 'Enter');
        await expectProp(page, 'a', 'checked', true);
        await expectProp(page, 'm', 'open', false);
        await expectFocus(page, 't');
      },
      Space: async (page) => {
        await press(page, 'Space');
        await expectFocus(page, 'a');
        await press(page, 'Space');
        await expectProp(page, 'a', 'checked', true);
        await expectProp(page, 'm', 'open', true);
        await press(page, 'End');
        await press(page, 'Space');
        await expectProp(page, 'm', 'open', false);
        await expectFocus(page, 't');
      },
      Escape: async (page) => {
        await press(page, 'ArrowDown');
        await expectFocus(page, 'a');
        await press(page, 'Escape');
        await expectProp(page, 'm', 'open', false);
        await expectFocus(page, 't');
      },
      Tab: async (page) => {
        await press(page, 'ArrowDown');
        await expectFocus(page, 'a');
        await press(page, 'Tab');
        await expectProp(page, 'm', 'open', false);
        await expectFocus(page, 'after');
      },
      'Printable characters': async (page) => {
        await press(page, 'ArrowDown');
        await expectFocus(page, 'a');
        await press(page, 'd');
        await expectFocus(page, 'c');
      },
    },
  },
  popover: {
    html: around(
      `<bb-popover id="p"><bb-button id="t" slot="trigger">View</bb-button><button id="a">One</button><button id="b">Two</button></bb-popover>`,
    ),
    start: 't',
    keys: {
      Enter: toggles('p', 'open', 'Enter', false, true),
      Space: toggles('p', 'open', 'Space', false, true),
      Escape: async (page) => {
        await press(page, 'Enter');
        await expectFocus(page, 'p');
        await press(page, 'Escape');
        await expectProp(page, 'p', 'open', false);
        await expectFocus(page, 't');
      },
      Tab: async (page) => {
        await press(page, 'Enter');
        await expectFocus(page, 'p');
        await press(page, 'Tab');
        await expectFocus(page, 'a');
        await press(page, 'Tab');
        await expectFocus(page, 'b');
        await expectProp(page, 'p', 'open', true);
        await press(page, 'Tab');
        await expectFocus(page, 'after');
        await expectProp(page, 'p', 'open', false);
      },
      'Shift+Tab': async (page) => {
        await press(page, 'Enter');
        await expectFocus(page, 'p');
        await press(page, 'Shift+Tab');
        await expectFocus(page, 't');
        await expectProp(page, 'p', 'open', true);
      },
    },
  },
  progress: { html: '<bb-progress id="x" value="40"></bb-progress>', start: '', keys: {} },
  radio: { html: around(radios), start: 'b', keys: arrows('c') },
  segmented: { html: around(segments), start: 'b', keys: arrows('c') },
  select: {
    html: around(
      `<bb-select id="s" label="City"><bb-option value="ankara">Ankara</bb-option><bb-option value="bursa">Bursa</bb-option><bb-option value="denizli">Denizli</bb-option></bb-select>`,
    ),
    start: 's',
    keys: {
      ArrowDown: async (page) => {
        await openSelect(page);
        await press(page, 'Home');
        await press(page, 'ArrowDown');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'bursa');
      },
      ArrowUp: async (page) => {
        await press(page, 'ArrowUp');
        await expectExpanded(page, true);
        await press(page, 'End');
        await press(page, 'ArrowUp');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'bursa');
      },
      Home: async (page) => {
        await openSelect(page);
        await press(page, 'End');
        await press(page, 'Home');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'ankara');
      },
      End: pick('Enter'),
      Enter: async (page) => {
        await press(page, 'Enter');
        await expectExpanded(page, true);
        await press(page, 'End');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'denizli');
      },
      Space: async (page) => {
        await press(page, 'Space');
        await expectExpanded(page, true);
        await press(page, 'End');
        await press(page, 'Space');
        await expectProp(page, 's', 'value', 'denizli');
      },
      Escape: async (page) => {
        const before = await prop(page, 's', 'value');
        await openSelect(page);
        await press(page, 'End');
        await press(page, 'Escape');
        await expectExpanded(page, false);
        expect(await prop(page, 's', 'value')).toBe(before);
      },
      Tab: async (page) => {
        await pick('Tab')(page);
        await expectFocus(page, 'after');
      },
      'Printable characters': async (page) => {
        await page.keyboard.type('d');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'denizli');
      },
    },
  },
  combobox: {
    html: `<bb-combobox id="m" label="Cities" multiple value="ankara,bursa"><bb-option value="ankara">Ankara</bb-option><bb-option value="bursa">Bursa</bb-option></bb-combobox><form id="f">${around('<bb-combobox id="s" label="City"><bb-option value="ankara">Ankara</bb-option><bb-option value="bursa">Bursa</bb-option><bb-option value="denizli">Denizli</bb-option></bb-combobox>')}</form>`,
    start: 's',
    keys: {
      'Printable characters': async (page) => {
        await page.keyboard.type('bu');
        await expectExpanded(page, true);
        await expect(page.locator('#s bb-option:visible')).toHaveText(['Bursa']);
      },
      ArrowDown: async (page) => {
        await openSelect(page);
        await press(page, 'ArrowDown');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'bursa');
      },
      ArrowUp: async (page) => {
        await press(page, 'ArrowUp');
        await expectExpanded(page, true);
        await press(page, 'ArrowUp');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'bursa');
      },
      PageDown: async (page) => {
        await openSelect(page);
        await press(page, 'PageDown');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'denizli');
      },
      PageUp: async (page) => {
        await press(page, 'ArrowUp');
        await expectExpanded(page, true);
        await press(page, 'PageUp');
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'ankara');
      },
      Backspace: async (page) => {
        await page.locator('#m input').focus();
        await press(page, 'Backspace');
        await expectProp(page, 'm', 'value', 'ankara');
      },
      Enter: async (page) => {
        await page.locator('#f').evaluate((form) =>
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            document.body.dataset['sent'] = 'yes';
          }),
        );
        await openSelect(page);
        await press(page, 'Enter');
        await expectProp(page, 's', 'value', 'ankara');
        await expectExpanded(page, false);
        await expect(page.locator('body')).not.toHaveAttribute('data-sent');
        await press(page, 'Enter');
        await expect(page.locator('body')).toHaveAttribute('data-sent', 'yes');
      },
      Escape: async (page) => {
        await page.keyboard.type('bu');
        await expectExpanded(page, true);
        await press(page, 'Escape');
        await expectExpanded(page, false);
        await expectProp(page, 's', 'value', '');
        await expect(page.locator('#s').getByRole('combobox')).toHaveValue('');
      },
      Tab: async (page) => {
        await openSelect(page);
        await press(page, 'Tab');
        await expectProp(page, 's', 'value', 'ankara');
        await expectFocus(page, 'after');
      },
    },
  },
  'file-drop': {
    html: around('<bb-file-drop id="g" label="Papers" multiple></bb-file-drop>'),
    start: 'g',
    keys: {
      Enter: fileKey('Enter'),
      Space: fileKey('Space'),
      Tab: async (page) => {
        await page.locator('#g input').setInputFiles([textFile('a.txt'), textFile('b.txt')]);
        await page.locator('#before').focus();
        for (const at of [/^g > input$/, /^g > remove remove-0$/, /^g > remove remove-1$/]) {
          await press(page, 'Tab');
          await expectFocus(page, at);
        }
        await press(page, 'Tab');
        await expectFocus(page, 'after');
      },
    },
  },
  'number-field': {
    html: `<form id="f">${around('<bb-number-field id="g" label="Cups" value="40"></bb-number-field>')}</form>`,
    start: 'g',
    keys: {
      ArrowUp: moves('g', 'ArrowUp', 41),
      ArrowDown: moves('g', 'ArrowDown', 39),
      PageUp: moves('g', 'PageUp', 50),
      PageDown: moves('g', 'PageDown', 30),
      Enter: async (page) => {
        await page.locator('#f').evaluate((form) =>
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            document.body.dataset['sent'] = 'yes';
          }),
        );
        await press(page, 'Enter');
        await expect(page.locator('body')).toHaveAttribute('data-sent', 'yes');
      },
      Tab: oneStop('g'),
    },
  },
  slider: {
    html: around('<bb-slider id="g" label="Volume" value="40"></bb-slider>'),
    start: 'g',
    keys: {
      ArrowRight: moves('g', 'ArrowRight', 41),
      ArrowLeft: moves('g', 'ArrowLeft', 39),
      ArrowUp: moves('g', 'ArrowUp', 41),
      ArrowDown: moves('g', 'ArrowDown', 39),
      // The size of the large step is up to the browser.
      PageUp: async (page) => {
        await press(page, 'PageUp');
        await expect.poll(async () => Number(await prop(page, 'g', 'value'))).toBeGreaterThan(41);
      },
      PageDown: async (page) => {
        await press(page, 'PageDown');
        await expect.poll(async () => Number(await prop(page, 'g', 'value'))).toBeLessThan(39);
      },
      Home: moves('g', 'Home', 0),
      End: moves('g', 'End', 100),
      Tab: oneStop('g'),
    },
  },
  switch: {
    html: '<bb-switch id="x">Sound</bb-switch>',
    start: 'x',
    keys: {
      Space: toggles('x', 'checked', 'Space', false, true),
      Enter: toggles('x', 'checked', 'Enter', false, true),
    },
  },
  tabs: {
    html: around(tabs('auto')),
    start: 'b',
    keys: {
      ArrowRight: moves('g', 'ArrowRight', 'c'),
      ArrowLeft: moves('g', 'ArrowLeft', 'a'),
      Home: moves('g', 'Home', 'a'),
      End: moves('g', 'End', 'c'),
      Enter: async (page) => {
        await manual(page);
        await press(page, 'ArrowRight');
        await expectProp(page, 'g', 'value', 'b');
        await press(page, 'Enter');
        await expectProp(page, 'g', 'value', 'c');
      },
      Space: async (page) => {
        await manual(page);
        await press(page, 'ArrowLeft');
        await expectProp(page, 'g', 'value', 'b');
        await press(page, 'Space');
        await expectProp(page, 'g', 'value', 'a');
      },
      Tab: async (page) => {
        await page.locator('#before').focus();
        await press(page, 'Tab');
        await expectFocus(page, 'b');
        await press(page, 'Tab');
        await expectFocus(page, 'pb');
      },
    },
  },
  'theme-toggle': {
    html: '<bb-theme-toggle id="x" storage-key=""></bb-theme-toggle>',
    start: 'x',
    keys: Object.fromEntries(
      ['Enter', 'Space'].map((key) => [
        key,
        async (page: Page) => {
          const before = await page.locator('html').getAttribute('data-theme');
          await press(page, key);
          await expect.poll(() => page.locator('html').getAttribute('data-theme')).not.toBe(before);
        },
      ]),
    ),
  },
  textarea: {
    html: `<form id="f">${around('<bb-textarea id="x" label="Note" value="abc"></bb-textarea>')}</form>`,
    start: 'x',
    keys: {
      Enter: async (page) => {
        await page.locator('#f').evaluate((form) =>
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            document.body.dataset['sent'] = 'yes';
          }),
        );
        await press(page, 'End');
        await press(page, 'Enter');
        await expectProp(page, 'x', 'value', 'abc\n');
        await expect(page.locator('body')).not.toHaveAttribute('data-sent');
      },
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, 'after');
      },
    },
  },
  toast: {
    html: `<bb-toast id="t" duration="0" dismissible heading="Saved">Done <button slot="action" id="undo">Undo</button></bb-toast>`,
    start: 'undo',
    keys: {
      Escape: async (page) => {
        await press(page, 'Escape');
        await expect(page.locator('#t')).toHaveCount(0);
      },
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, /^t > /);
      },
      Enter: toastAction('Enter'),
      Space: toastAction('Space'),
    },
  },
  tooltip: {
    html: around(
      `<bb-tooltip id="x" content="Info"><button id="trigger">Help</button></bb-tooltip>`,
    ),
    start: 'before',
    keys: {
      Escape: async (page) => {
        await press(page, 'Tab');
        await expectProp(page, 'x', 'open', true);
        await press(page, 'Escape');
        await expectProp(page, 'x', 'open', false);
        await expectFocus(page, 'trigger');
      },
      Tab: async (page) => {
        await press(page, 'Tab');
        await expectFocus(page, 'trigger');
        await press(page, 'Tab');
        await expectFocus(page, 'after');
      },
    },
  },
};

const contracts = Object.fromEntries(
  await Promise.all(
    Object.keys(matrix).map(async (name) => {
      const file = `../../packages/core/src/components/${name}/${name}.a11y.ts`;
      const { a11y } = (await import(file)) as { a11y: { keys?: readonly { key: string }[] } };
      return [name, (a11y.keys ?? []).map((row) => row.key)] as const;
    }),
  ),
);

async function mount(page: Page, { html, start }: Matrix, dir = 'ltr'): Promise<void> {
  await setMotion(page, 'reduced');
  await page.goto('/pages/button.html');
  await page.waitForFunction(() => customElements.get('bb-tooltip') !== undefined);
  await page.evaluate(
    async ([markup, direction]) => {
      document.documentElement.dir = direction!;
      document.documentElement.lang = 'en';
      document.querySelector('main')!.innerHTML = markup!;
      document.body.addEventListener('click', () => {
        document.body.dataset['clicks'] = String(Number(document.body.dataset['clicks'] ?? 0) + 1);
      });
      for (const el of document.querySelectorAll('main *'))
        await (el as Element & { updateComplete?: Promise<unknown> }).updateComplete;
    },
    [html, dir],
  );
  if (!start) return;
  await page.locator(`#${start}`).evaluate((el) => (el as HTMLElement).focus());
  if (start !== 'opener') return;
  await page.locator('#d').evaluate((el) => (el as HTMLElement & { show(): void }).show());
  await expectProp(page, 'd', 'open', true);
}

test('every component has a row in the matrix', async () => {
  const { readdirSync } = await import('node:fs');
  const dirs = readdirSync('packages/core/src/components', { withFileTypes: true });
  expect(Object.keys(matrix).sort()).toEqual(
    dirs
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort(),
  );
});

for (const [name, entry] of Object.entries(matrix)) {
  test.describe(`bb-${name} keyboard`, () => {
    test('the checks match the contract', () => {
      expect(Object.keys(entry.keys).sort()).toEqual([...contracts[name]!].sort());
    });
    for (const [key, check] of Object.entries(entry.keys))
      test(key, async ({ page }) => {
        await mount(page, entry);
        await check(page);
      });
  });
}

for (const name of ['radio', 'segmented', 'tabs']) {
  test(`bb-${name}: left and right arrows are reversed in RTL`, async ({ page }) => {
    await mount(page, matrix[name]!, 'rtl');
    await press(page, 'ArrowRight');
    await expectProp(page, 'g', 'value', 'a');
    await press(page, 'ArrowLeft');
    await expectProp(page, 'g', 'value', 'b');
  });
}
