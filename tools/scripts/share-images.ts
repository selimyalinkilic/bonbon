/**
 * Makes the preview pictures of the site (`apps/docs/public/share/*.png`, 1200 x 630): what X, Slack
 * or WhatsApp shows beside a link. They are drawn with the real elements and committed, because the
 * server that builds the site has no browser.
 *
 *   pnpm --filter @bonbon-ui/docs build && pnpm share-images [name ...]
 */
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve } from 'node:path';

import { chromium } from '@playwright/test';

import { shareImages } from '../../apps/docs/src/seo.ts';
import { templates } from '../../apps/docs/src/templates/index.ts';

const root = resolve(import.meta.dirname, '..', '..');
const dist = join(root, 'apps/docs/dist');
const out = join(root, 'apps/docs/public/share');

interface Card {
  heading: string;
  text: string;
  accent?: string;
  /** The picture on the right side. */
  scene: string;
}

const frame = (path: string, className = '') =>
  `<div class="window ${className}"><iframe src="${path}" tabindex="-1"></iframe></div>`;

const settings = `<bb-card data-accent="lilac"><div class="stack"><b>Settings</b>
  <bb-switch checked>Notifications</bb-switch><bb-switch>Quiet hours</bb-switch>
  <bb-checkbox checked>Weekly summary</bb-checkbox></div></bb-card>`;
const buttons = `<div class="row"><bb-button>Save</bb-button><bb-button variant="ghost">Cancel</bb-button>
  <bb-button variant="danger">Delete</bb-button></div>`;
const upload = `<bb-card data-accent="mint"><div class="stack"><bb-progress label="Upload" value="64" show-value></bb-progress>
  <div class="row"><bb-badge>New</bb-badge><bb-badge variant="success">Paid</bb-badge><bb-badge variant="info" dot>Live</bb-badge></div></div></bb-card>`;
const rating = `<bb-card data-accent="pink"><div class="stack"><bb-rating label="How was it?" value="4"></bb-rating></div></bb-card>`;
const fields = `<bb-card data-accent="butter"><div class="stack"><bb-input label="Name" value="Robin"></bb-input>
  <bb-slider label="Volume" value="60"></bb-slider></div></bb-card>`;
const calendar = `<bb-calendar value="2027-01-14"></bb-calendar>`;

const elements = `<div class="columns"><div class="stack">${settings}${upload}${rating}</div>
  <div class="stack">${buttons}${calendar}</div></div>`;
const code: Record<string, string> = {
  react: `import { Button } from '@bonbon-ui/react';\n\n<Button onClick={save}>\n  Save\n</Button>`,
  vue: `import { BbSwitch } from '@bonbon-ui/vue';\n\n<BbSwitch v-model="on">\n  Notifications\n</BbSwitch>`,
  svelte: `import { Button } from '@bonbon-ui/svelte';\n\n<Button onclick={save}>\n  Save\n</Button>`,
  angular: `import { BbButton } from '@bonbon-ui/angular';\n\n<bb-button (click)="save()">\n  Save\n</bb-button>`,
  solid: `import '@bonbon-ui/solid';\nimport 'bonbon-ui/button';\n\n<bb-button onClick={save}>\n  Save\n</bb-button>`,
};
const codeScene = (text: string) =>
  `<div class="stack wide"><pre>${text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</pre>
   ${buttons}<div class="columns">${settings}${upload}</div></div>`;

const cards: Record<string, Card> = {
  home: {
    heading: 'Web Components UI library',
    text: '79 components with hard shadows, springy motion and dark mode.',
    scene: elements,
  },
  docs: {
    heading: 'Docs',
    text: 'Install it, theme it, test it and render it on the server.',
    accent: 'sky',
    scene: codeScene(
      `npm i bonbon-ui\n\nimport 'bonbon-ui/button';\n\n<bb-button>Save</bb-button>`,
    ),
  },
  components: {
    heading: 'Components',
    text: '79 accessible elements that work in every framework.',
    accent: 'mint',
    scene: `<div class="columns"><div class="stack">${fields}${rating}${buttons}</div><div class="stack">${settings}${upload}</div></div>`,
  },
  blocks: {
    heading: 'Blocks',
    text: 'Ready sections: copy the code and change the words.',
    accent: 'butter',
    scene: `<div class="stack">${frame('/blocks/preview/pricing/', 'section')}${frame('/blocks/preview/newsletter/', 'section low')}</div>`,
  },
  templates: {
    heading: 'Templates',
    text: 'Whole pages to start a project from.',
    accent: 'pink',
    scene: `<div class="pile">${frame('/templates/preview/store/', 'back')}${frame('/templates/preview/landing/', 'front')}</div>`,
  },
  themes: {
    heading: 'Themes',
    text: 'Choose color, corners, shadows and motion, and copy the code.',
    accent: 'peach',
    scene: `<div class="swatches">${['lilac', 'mint', 'peach', 'sky', 'butter', 'pink']
      .map(
        (accent) =>
          `<bb-card data-accent="${accent}"><div class="stack"><b>${accent[0]?.toUpperCase()}${accent.slice(1)}</b><bb-switch checked>On</bb-switch><bb-button>Save</bb-button></div></bb-card>`,
      )
      .join('')}</div>`,
  },
  ...Object.fromEntries(
    Object.entries(code).map(([name, text], i) => [
      name,
      {
        heading: `UI components for ${name[0]?.toUpperCase()}${name.slice(1)}`,
        text: 'Typed, accessible, with dark mode built in.',
        accent: ['sky', 'mint', 'peach', 'pink', 'butter'][i] ?? 'lilac',
        scene: codeScene(text),
      },
    ]),
  ),
  ...Object.fromEntries(
    templates.map(({ slug, title }, i) => [
      `template-${slug}`,
      {
        heading: title,
        text: 'A free template for HTML, React, Vue, Svelte, Angular and Solid.',
        accent: ['lilac', 'mint', 'peach', 'sky', 'butter', 'pink'][i % 6] ?? 'lilac',
        scene: frame(`/templates/preview/${slug}/`),
      },
    ]),
  ),
};

const css = `
  html, body { margin: 0; overflow: hidden; }
  .share { position: relative; inline-size: 1200px; block-size: 630px; overflow: hidden; box-sizing: border-box;
    background: var(--bb-bg); color: var(--bb-ink); font: 500 26px/1.4 var(--bb-font-sans); }
  .side { position: absolute; inset-block: 0; inset-inline-start: 64px; inline-size: 420px;
    display: flex; flex-direction: column; justify-content: center; gap: 24px; }
  .mark { position: absolute; inset-block-start: 56px; font-size: 32px; font-weight: 600; }
  .mark b { font-weight: 800; }
  .side h1 { margin: 0; font: 800 60px/1.05 var(--bb-font-display); letter-spacing: -0.02em; }
  .side p { margin: 0; }
  .site { position: absolute; inset-block-end: 56px; padding: 6px 18px; border: 2.5px solid var(--bb-line);
    border-radius: 999px; background: var(--bb-accent); color: var(--bb-on-accent, #2b2640); font-size: 22px; font-weight: 700; }
  .scene { position: absolute; inset-inline-start: 530px; inset-block: 0; inline-size: 640px; display: grid; align-items: center; font-size: 16px; }
  .stack { display: grid; gap: 20px; align-content: start; }
  .row { display: flex; gap: 14px; align-items: center; }
  .columns { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
  .swatches { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  pre { margin: 0; padding: 24px 28px; border: 2.5px solid var(--bb-line); border-radius: 18px; background: var(--bb-surface);
    box-shadow: 6px 6px 0 var(--bb-line); font: 500 20px/1.5 var(--bb-font-mono); }
  .window { inline-size: 760px; block-size: 520px; overflow: hidden; border: 3px solid var(--bb-line); border-radius: 20px;
    box-shadow: 8px 8px 0 var(--bb-line); background: var(--bb-surface); }
  .window iframe { inline-size: 1280px; block-size: 876px; border: 0; transform: scale(0.594); transform-origin: 0 0; }
  .section { inline-size: 620px; block-size: 316px; }
  .section iframe { inline-size: 1100px; transform: scale(0.564); }
  .low { block-size: 190px; }
  .pile { position: relative; block-size: 630px; }
  .pile .window { position: absolute; }
  .pile .back { inset-block-start: 40px; inset-inline-start: 90px; }
  .pile .front { inset-block-start: 230px; inset-inline-start: 0; }
`;

const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};
const server = createServer((request, response) => {
  let file = join(
    dist,
    normalize(decodeURIComponent(new URL(request.url ?? '/', 'http://x').pathname)),
  );
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    const body = readFileSync(file);
    response.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

const only = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  for (const { name } of shareImages) {
    if (only.length && !only.includes(name)) continue;
    const card = cards[name];
    if (!card) throw new Error(`no card for the share image "${name}"`);
    // This page has the tokens, the fonts and every element; only its body is replaced.
    await page.goto(`${origin}/themes/preview/elements/`, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: css });
    await page.evaluate(({ heading, text, accent, scene }) => {
      document.body.innerHTML = `<div class="share" data-accent="${accent ?? 'lilac'}"><div class="side">
          <span class="mark">bonbon<b>UI</b></span><h1>${heading}</h1><p>${text}</p>
          <span class="site">bonbonui.dev</span></div><div class="scene">${scene}</div></div>`;
    }, card);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    await page.screenshot({ path: join(out, `${name}.png`) });
    console.log(`share: ${name}.png`);
  }
} finally {
  await browser.close();
  server.close();
}
