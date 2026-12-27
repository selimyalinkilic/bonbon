/**
 * Hydration of every element, in a real browser (T-30).
 *
 * The per-component files in this folder check the server output. This one takes that output for
 * all elements, loads it in Chromium with no script (the browser builds the shadow roots from the
 * Declarative Shadow DOM alone) with the tokens and themes linked as on a real page, then
 * loads the client bundle (built from the published `dist`) and checks the upgrade:
 * - the shadow root is adopted, not replaced, and its structure does not change (no second copy),
 * - the box of the element does not move or resize (no layout shift),
 * - nothing is logged as an error or a warning.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { type Browser, chromium, type Page } from '@playwright/test';

import { renderToString } from '../../packages/core/src/ssr/index.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const componentsDir = join(root, 'packages/core/src/components');

/** One representative server-rendered fragment for every tag that is used on its own. */
const SAMPLES: Record<string, string> = {
  'bb-accordion': `<bb-accordion exclusive><bb-accordion-item open><span slot="summary">Question</span><p>Answer</p></bb-accordion-item><bb-accordion-item><span slot="summary">Other</span><p>Reply</p></bb-accordion-item></bb-accordion>`,
  'bb-badge': `<bb-badge variant="success" dot>Ready</bb-badge>`,
  'bb-button': `<bb-button variant="ghost" size="lg">Cancel</bb-button>`,
  'bb-card': `<bb-card elevation="flat"><h3 slot="heading">Track a parcel</h3><p>Tracking code</p></bb-card>`,
  'bb-checkbox': `<bb-checkbox checked>Newsletter</bb-checkbox>`,
  'bb-dialog': `<bb-dialog label="Confirm deletion">This entry will be deleted.</bb-dialog>`,
  'bb-drawer': `<bb-drawer label="Filters" placement="start">Pick a color.</bb-drawer>`,
  'bb-icon': `<bb-icon name="check"></bb-icon>`,
  'bb-input': `<bb-input label="Full name" value="Robin"></bb-input>`,
  'bb-loading-dots': `<bb-loading-dots label="Loading"></bb-loading-dots>`,
  'bb-menu': `<bb-menu><bb-button slot="trigger">File</bb-button><bb-menu-item value="copy">Copy</bb-menu-item><bb-menu-item type="checkbox" checked>Grid</bb-menu-item></bb-menu>`,
  'bb-combobox': `<bb-combobox label="City" value="bursa"><bb-option value="ankara">Ankara</bb-option><bb-option value="bursa">Bursa</bb-option></bb-combobox>`,
  'bb-alert': `<bb-alert heading="Hello" closable>Text</bb-alert>`,
  'bb-avatar': `<bb-avatar name="Ada Lovelace" status="online"></bb-avatar>`,
  'bb-chip': `<bb-chip removable>Coffee</bb-chip>`,
  'bb-divider': `<bb-divider label="or"></bb-divider>`,
  'bb-kbd': `<bb-kbd keys="Mod+K"></bb-kbd>`,
  'bb-skeleton': `<bb-skeleton lines="2"></bb-skeleton>`,
  'bb-masked-input': `<bb-masked-input data-testid="card" label="Card number"></bb-masked-input>`,
  'bb-password-input': `<bb-password-input data-testid="password" label="Password"></bb-password-input>`,
  'bb-pin-input': `<bb-pin-input data-testid="code" label="Code from the SMS"></bb-pin-input>`,
  'bb-phone-input': `<bb-phone-input data-testid="phone" label="Phone" country="TR"></bb-phone-input>`,
  'bb-country-select': `<bb-country-select data-testid="country" label="Country"></bb-country-select>`,
  'bb-tag-input': `<bb-tag-input data-testid="tags" label="Keywords" value="tea,coffee"></bb-tag-input>`,
  'bb-pagination': `<bb-pagination data-testid="pages" page="5" total="20"></bb-pagination>`,
  'bb-breadcrumbs': `<bb-breadcrumbs data-testid="way"><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a><a href="#beans">Beans</a></bb-breadcrumbs>`,
  'bb-stepper': `<bb-stepper data-testid="order" step="2"><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper>`,
  'bb-celebrate': `<bb-celebrate data-testid="party" on="click"><bb-button>Place order</bb-button></bb-celebrate>`,
  'bb-calendar': `<bb-calendar data-testid="day" value="2026-12-17"></bb-calendar>`,
  'bb-date-picker': `<bb-date-picker data-testid="day" label="Delivery day" value="2026-12-17"></bb-date-picker>`,
  'bb-color-picker': `<bb-color-picker data-testid="color" label="Color" value="#cdb4ff"></bb-color-picker>`,
  'bb-rating': `<bb-rating data-testid="stars" label="How was it?" value="3"></bb-rating>`,
  'bb-sticker': `<bb-sticker data-testid="new">New</bb-sticker>`,
  'bb-marquee': `<bb-marquee data-testid="band"><span>Coffee</span><span>Cocoa</span><span>Tea</span><span>Lemonade</span><span>Water</span></bb-marquee>`,
  'bb-toolbar': `<bb-toolbar label="Text" data-testid="text"><bb-toggle-group label="Style" multiple value="bold"><bb-button variant="ghost" value="bold">Bold</bb-button><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group><bb-divider orientation="vertical"></bb-divider><bb-toggle-group label="Side" value="left"><bb-button variant="ghost" value="left">Left</bb-button><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group><bb-button>Save</bb-button></bb-toolbar>`,
  'bb-carousel': `<bb-carousel data-testid="cards" label="Cards"><bb-card><h3>Slide 1</h3><p>Some words about number 1.</p></bb-card><bb-card><h3>Slide 2</h3><p>Some words about number 2.</p></bb-card><bb-card><h3>Slide 3</h3><p>Some words about number 3.</p></bb-card><bb-card><h3>Slide 4</h3><p>Some words about number 4.</p></bb-card></bb-carousel>`,
  'bb-command': `<bb-command data-testid="commands"><button value="new" data-group="File" data-shortcut="Mod+N" data-keywords="create document">New file</button><button value="open" data-group="File">Open file</button><button value="theme" data-group="View" data-keywords="night dark">Change the theme</button><button value="off" data-group="View" disabled>Full screen</button><a href="#help" data-group="Help">Help pages</a></bb-command><p>Press Ctrl+K, or Command+K on a Mac.</p>`,
  'bb-tree': `<bb-tree data-testid="files" label="Files" value="card.ts"><bb-tree-item label="src" expanded><bb-tree-item label="components" expanded><bb-tree-item label="button.ts"></bb-tree-item><bb-tree-item label="card.ts"></bb-tree-item></bb-tree-item><bb-tree-item label="main.ts"></bb-tree-item></bb-tree-item><bb-tree-item label="tests"><bb-tree-item label="main.test.ts"></bb-tree-item></bb-tree-item><bb-tree-item label="README.md"></bb-tree-item></bb-tree>`,
  'bb-sortable': `<bb-sortable data-testid="tasks" label="Tasks"><div>Water the plants</div><div>Buy milk</div><div>Call home</div><div>Write a letter</div></bb-sortable>`,
  'bb-table': `<bb-table data-testid="drinks" label="Drinks" columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]' rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12},{"id":"d","name":"Water","kind":"Cold"}]'></bb-table>`,
  'bb-copy-button': `<bb-copy-button data-testid="it" value="npm i bonbon-ui"></bb-copy-button>`,
  'bb-download-button': `<bb-download-button data-testid="it" href="/report.pdf"></bb-download-button>`,
  'bb-context-menu': `<bb-context-menu data-testid="it" label="File"><p slot="area">plan.pdf</p><bb-menu-item value="open">Open</bb-menu-item></bb-context-menu>`,
  'bb-tour': `<bb-tour data-testid="it"><bb-tour-step heading="Welcome">Four stops, one minute.</bb-tour-step></bb-tour>`,
  'bb-board': `<bb-board data-testid="it" label="Roastery"><bb-board-column heading="To do"><div>Order beans</div><div>Call the baker</div></bb-board-column><bb-board-column heading="Done"><div>Print labels</div></bb-board-column></bb-board>`,
  'bb-audio': `<bb-audio data-testid="it" heading="Music box"><audio controls></audio></bb-audio>`,
  'bb-hover-card': `<bb-hover-card data-testid="it"><a slot="trigger" href="#there">Maya</a>Roaster</bb-hover-card>`,
  'bb-countdown': `<bb-countdown data-testid="it" seconds="90"></bb-countdown>`,
  'bb-signature': `<bb-signature data-testid="it" label="Signature"></bb-signature>`,
  // With `value`: a server cannot see the text in an element, that is colored once the script is there.
  'bb-code': `<bb-code data-testid="it" syntax="js" value="const cups = 2;"></bb-code>`,
  'bb-qr-code': `<bb-qr-code data-testid="it" value="https://example.com"></bb-qr-code>`,
  'bb-timeline': `<bb-timeline data-testid="it" label="Order"><bb-timeline-item time="Monday, 09:12" heading="Order placed">Two cups and a bag of beans.</bb-timeline-item><bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current">The courier has your parcel.</bb-timeline-item><bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item></bb-timeline>`,
  'bb-stat': `<bb-stat data-testid="it" label="Orders" value="1,284" change="12%">Compared with last week</bb-stat>`,
  'bb-chat-bubble': `<bb-chat-bubble data-testid="it" name="Maya" time="09:41"><bb-avatar slot="avatar" name="Maya Chen" size="sm"></bb-avatar>The parcel is here!</bb-chat-bubble>`,
  'bb-compare': `<bb-compare data-testid="it" label="Room before and after" before-label="Before" after-label="After"><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div><div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div></bb-compare>`,
  'bb-indicator': `<bb-indicator data-testid="it" count="3" label="3 unread messages"><bb-button variant="ghost">Inbox</bb-button></bb-indicator>`,
  'bb-list': `<bb-list data-testid="it" label="Settings"><bb-list-item href="#profile" description="Name, picture and address" current>Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item><bb-list-item interactive description="How we reach you">Notifications</bb-list-item><bb-list-item description="Shown in the app only">Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch></bb-list-item></bb-list>`,
  'bb-navbar': `<bb-navbar data-testid="it" label="Shop"><a slot="brand" href="#home">Bean and Cup</a><a href="#coffee" aria-current="page">Coffee</a><a href="#cups">Cups</a><a href="#stories">Stories</a><bb-button slot="end" size="sm">Basket</bb-button></bb-navbar>`,
  'bb-footer': `<bb-footer data-testid="it"><span slot="brand">Bean and Cup. Roasted on Tuesdays.</span><bb-footer-group label="Shop"><a href="#coffee">Coffee</a><a href="#cups">Cups</a></bb-footer-group><bb-footer-group label="Help"><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group><span slot="legal">© Bean and Cup</span><a slot="end" href="#privacy">Privacy</a></bb-footer>`,
  'bb-scrollspy': `<bb-scrollspy data-testid="it" label="On this page"><a href="#beans">Beans</a></bb-scrollspy>`,
  'bb-range-slider': `<bb-range-slider data-testid="it" label="Price" value="20/80" show-value></bb-range-slider>`,
  'bb-empty-state': `<bb-empty-state data-testid="it" heading="No recipes yet">Save the ones you like.</bb-empty-state>`,
  'bb-field-group': `<bb-field-group data-testid="it" label="Delivery address" columns="2"><p>City</p></bb-field-group>`,
  'bb-sidebar': `<bb-sidebar data-testid="it" label="Shop" collapsible><bb-sidebar-group label="Shop"><bb-sidebar-item href="#a" current>Orders</bb-sidebar-item><bb-sidebar-item>Customers</bb-sidebar-item></bb-sidebar-group></bb-sidebar>`,
  'bb-time-picker': `<bb-time-picker data-testid="it" label="Start" value="09:30"></bb-time-picker>`,
  'bb-file-drop': `<bb-file-drop label="Papers" multiple></bb-file-drop>`,
  'bb-number-field': `<bb-number-field label="Cups" value="2" min="0"></bb-number-field>`,
  'bb-popover': `<bb-popover><bb-button slot="trigger">View</bb-button><p>Any content.</p></bb-popover>`,
  'bb-progress': `<bb-progress label="Upload" value="40" show-value></bb-progress>`,
  'bb-radio-group': `<bb-radio-group label="Contact" value="mail"><bb-radio value="mail">Email</bb-radio><bb-radio value="sms">SMS</bb-radio></bb-radio-group>`,
  'bb-segmented': `<bb-segmented value="week"><bb-segment value="day">Day</bb-segment><bb-segment value="week">Week</bb-segment></bb-segmented>`,
  'bb-select': `<bb-select label="City" value="bursa"><bb-option value="ankara">Ankara</bb-option><bb-option value="bursa">Bursa</bb-option></bb-select>`,
  'bb-slider': `<bb-slider label="Volume" value="40" show-value unit="percent"></bb-slider>`,
  'bb-switch': `<bb-switch checked>Notifications</bb-switch>`,
  'bb-tabs': `<bb-tabs value="overview"><bb-tab value="overview">General</bb-tab><bb-tab value="specs">Specs</bb-tab><bb-tab-panel value="overview"><p>Ships every day.</p></bb-tab-panel><bb-tab-panel value="specs"><p>Size.</p></bb-tab-panel></bb-tabs>`,
  'bb-textarea': `<bb-textarea label="Note" value="Two\nlines" counter></bb-textarea>`,
  'bb-theme-toggle': `<bb-theme-toggle></bb-theme-toggle>`,
  'bb-toast': `<bb-toast variant="success" heading="Saved">Changes saved.</bb-toast>`,
  'bb-toast-region': `<bb-toast-region></bb-toast-region>`,
  'bb-tooltip': `<bb-tooltip content="About shipping"><button type="button">Shipping</button></bb-tooltip>`,
};

/**
 * Elements whose server output is known to differ from the upgraded element. Each entry is
 * measured last (so it cannot shift the others) and the test asserts that it STILL differs, so the
 * entry has to be deleted the day the gap is fixed.
 */
const KNOWN_GAPS: Record<string, string> = {};

/** What only the browser can know comes with the upgrade; the boxes stay as they are. */
const CLIENT_PARTS: Record<string, string> = {
  'bb-marquee': 'the pause button, once it moves',
  'bb-carousel': 'a dot for every slide',
  'bb-sortable': 'a row with a handle for every entry',
  'bb-audio': 'the controls, in place of those of the browser',
  'bb-board': 'a row with a handle for every card',
};

/** Sample tags, known gaps last. */
const TAGS = Object.keys(SAMPLES).sort((a, b) => Number(a in KNOWN_GAPS) - Number(b in KNOWN_GAPS));

let browser: Browser;
let bundle = '';
let page: Page;
const problems: string[] = [];

interface Snapshot {
  tag: string;
  /** Elements of the shadow root as `tag[part]`: its structure, without attributes the client adds. */
  shadow: string;
  width: number;
  height: number;
  x: number;
  y: number;
}

/** Collect the shadow structure and box of the first element of each sample tag. */
function snapshotAll(tags: string[]): Promise<Snapshot[]> {
  return page.evaluate((list) => {
    const w = window as unknown as { __roots?: Record<string, ShadowRoot | null> };
    w.__roots ??= {};
    return list.map((tag) => {
      const el = document.querySelector(`[data-sample="${tag}"] > ${tag}`) as HTMLElement;
      const rect = el.getBoundingClientRect();
      w.__roots![tag] ??= el.shadowRoot;
      return {
        tag,
        shadow: [...(el.shadowRoot?.querySelectorAll('*') ?? [])]
          .filter((node) => node.localName !== 'style')
          .map((node) => `${node.localName}[${node.getAttribute('part') ?? ''}]`)
          .join(' '),
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
        x: Math.round(rect.x * 10) / 10,
        y: Math.round(rect.y * 10) / 10,
      };
    });
  }, tags);
}

before(async () => {
  // Register every component on the server first, then render the samples.
  for (const dir of readdirSync(componentsDir)) {
    await import(`../../packages/core/src/components/${dir}/index.ts`);
  }
  const fragments = await Promise.all(
    TAGS.map(
      async (tag) =>
        `<section data-sample="${tag}" style="margin:8px">${await renderToString(SAMPLES[tag]!)}</section>`,
    ),
  );
  // What a Declarative Shadow DOM page links: the tokens and the themes. `undefined.css` is only for
  // the light DOM placeholders of the client-upgrade frameworks, which have no shadow root yet.
  const css = ['tokens', 'themes']
    .map((name) => readFileSync(join(root, 'packages/tokens/dist', `${name}.css`), 'utf8'))
    .join('\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}</style></head><body>${fragments.join('')}</body></html>`;

  // The client bundle is built with the Vite of the playground app, as the browser would get it.
  const vite = createRequire(join(root, 'apps/playground/package.json'))('vite') as {
    build: (config: object) => Promise<unknown>;
  };
  const built = await vite.build({
    configFile: false,
    root,
    logLevel: 'silent',
    build: {
      write: false,
      minify: false,
      lib: { entry: join(root, 'tests/ssr/hydration.entry.ts'), name: 'bbAll', formats: ['iife'] },
    },
  });
  const output = (Array.isArray(built) ? built[0] : built) as {
    output: { type: string; code?: string }[];
  };
  bundle = output.output.find((chunk) => chunk.type === 'chunk')?.code ?? '';
  assert.ok(bundle.length > 1000, 'the client bundle is empty');

  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1000, height: 900 } });
  page = await context.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e}`));
  await page.setContent(html, { waitUntil: 'load' });
});

after(async () => {
  await browser?.close();
});

describe('hydration of every element', () => {
  const tags = TAGS;
  let before_: Snapshot[] = [];
  let after_: Snapshot[] = [];

  it('covers every component folder of the core package', () => {
    const names = tags.map((t) => t.replace(/^bb-/, ''));
    const covered = new Set([...names, ...names.map((n) => n.replace(/-region$|-group$/, ''))]);
    const folders = readdirSync(componentsDir);
    const missing = folders.filter((dir) => !covered.has(dir));
    assert.deepEqual(missing, [], 'components without a hydration sample');
    const entry = readFileSync(join(root, 'tests/ssr/hydration.entry.ts'), 'utf8');
    const notBundled = folders.filter((dir) => !entry.includes(`/components/${dir}/index.js`));
    assert.deepEqual(notBundled, [], 'components missing from hydration.entry.ts');
  });

  it('is rendered with Declarative Shadow DOM before any script runs', async () => {
    before_ = await snapshotAll(tags);
    const flat = before_.filter((s) => !s.shadow).map((s) => s.tag);
    assert.deepEqual(flat, [], 'elements the server rendered without a shadow root');
  });

  it('upgrades every element without errors or warnings', async () => {
    await page.addScriptTag({ content: bundle });
    await page.evaluate(async (list) => {
      await Promise.all(list.map((tag) => customElements.whenDefined(tag)));
      await Promise.all(
        list.map(
          (tag) =>
            (document.querySelector(tag) as { updateComplete?: Promise<unknown> }).updateComplete,
        ),
      );
    }, tags);
    after_ = await snapshotAll(tags);
    assert.deepEqual(problems, []);
  });

  it('adopts the server-rendered shadow root instead of replacing it', async () => {
    const replaced = await page.evaluate((list) => {
      const roots = (window as unknown as { __roots: Record<string, ShadowRoot> }).__roots;
      return list.filter(
        (tag) =>
          document.querySelector(`[data-sample="${tag}"] > ${tag}`)?.shadowRoot !== roots[tag],
      );
    }, tags);
    assert.deepEqual(replaced, []);
  });

  it('keeps the structure of every shadow root unchanged by the upgrade (no second copy, no rebuild)', () => {
    const changed = after_
      .filter((a, i) => a.shadow !== before_[i]?.shadow && !(a.tag in CLIENT_PARTS))
      .map((a) => a.tag);
    for (const t of changed)
      console.log(
        'STRUCT',
        t,
        '\n B',
        before_.find((b) => b.tag === t)?.shadow,
        '\n A',
        after_.find((b) => b.tag === t)?.shadow,
      );
    assert.deepEqual(changed, [], 'elements whose shadow structure changed');
  });

  it('does not move or resize any element when it upgrades', () => {
    const box = (a: Snapshot) => `${a.width}x${a.height}@${a.x},${a.y}`;
    const moved = after_
      .map((a, i) => ({ a, b: before_[i]! }))
      .filter(({ a }) => !(a.tag in KNOWN_GAPS))
      .filter(
        ({ a, b }) =>
          Math.abs(a.width - b.width) > 1 ||
          Math.abs(a.height - b.height) > 1 ||
          Math.abs(a.x - b.x) > 1 ||
          Math.abs(a.y - b.y) > 1,
      )
      .map(({ a, b }) => `${a.tag}: ${box(b)} -> ${box(a)}`);
    assert.deepEqual(moved, []);
  });

  it('speaks the language of the page after the upgrade, like an element that never saw a server', async () => {
    const english = await browser.newPage({ viewport: { width: 1000, height: 900 } });
    const samples = Object.fromEntries(
      await Promise.all(tags.map(async (tag) => [tag, await renderToString(SAMPLES[tag]!)])),
    ) as Record<string, string>;
    await english.setContent(
      `<!doctype html><html lang="en"><body>${tags.map((t) => `<section data-sample="${t}">${samples[t]}</section>`).join('')}</body></html>`,
    );
    await english.addScriptTag({ content: bundle });
    // esbuild names the functions below with a helper the page does not have.
    await english.evaluate('globalThis.__name = (f) => f');
    const wrong = await english.evaluate(async (sources) => {
      const settle = async (el: Element) => {
        const lit = el as Element & { updateComplete?: Promise<unknown> };
        for (let i = 0; i < 3; i++) await lit.updateComplete;
      };
      const read = (el: Element): string => {
        const root = el.shadowRoot!;
        const names = [...root.querySelectorAll('*')].flatMap((n) =>
          ['aria-label', 'aria-valuetext', 'placeholder', 'title'].map(
            (a) => n.getAttribute(a) ?? '',
          ),
        );
        const values = [...root.querySelectorAll('input')].map((n) => n.value);
        const text = [...root.querySelectorAll('*')]
          .filter((n) => n.localName !== 'style')
          .flatMap((n) => [...n.childNodes].filter((c) => c.nodeType === 3))
          .map((c) => c.textContent!.trim());
        return [...names, ...values, ...text].filter(Boolean).join(' | ');
      };
      const out: string[] = [];
      for (const [tag, markup] of Object.entries(sources)) {
        const served = document.querySelector(`[data-sample="${tag}"] > ${tag}`)!;
        const box = document.createElement('div');
        document.body.append(box);
        box.innerHTML = markup;
        const fresh = box.querySelector(tag)!;
        await settle(served);
        await settle(fresh);
        if (read(served) !== read(fresh)) out.push(`${tag}: ${read(served)} <> ${read(fresh)}`);
        box.remove();
      }
      return out;
    }, SAMPLES);
    await english.close();
    assert.deepEqual(wrong, []);
  });

  it('is rendered in the language given to renderToString, or in the one of the element', async () => {
    const input = '<bb-number-field value="1234.5"></bb-number-field>';
    assert.match(await renderToString(input), /1,234\.5/);
    assert.match(await renderToString(input, { lang: 'en-GB' }), /1,234\.5/);
    assert.match(
      await renderToString('<bb-number-field lang="de" value="1234.5"></bb-number-field>'),
      /1\.234,5/,
    );
    // Two pages at the same time do not mix their languages.
    const [de, en] = await Promise.all([
      renderToString(input, { lang: 'de' }),
      renderToString(input, { lang: 'en' }),
    ]);
    assert.match(de, /1\.234,5/);
    assert.match(en, /1,234\.5/);
  });

  it('still differs where a known gap is listed (delete the entry once it is fixed)', () => {
    for (const tag of Object.keys(KNOWN_GAPS)) {
      const a = after_.find((s) => s.tag === tag)!;
      const b = before_.find((s) => s.tag === tag)!;
      assert.ok(
        Math.abs(a.height - b.height) > 1 || Math.abs(a.width - b.width) > 1,
        `${tag} no longer changes size on upgrade: remove it from KNOWN_GAPS`,
      );
    }
  });
});
