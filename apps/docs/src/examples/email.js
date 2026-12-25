import 'bonbon-ui';

// Ready-made HTML from the package. On a server, renderEmail() fills in your own data.
const templates = {
  welcome: () => import('@bonbon-ui/email/templates/welcome.en.html?raw'),
  'verify-email': () => import('@bonbon-ui/email/templates/verify-email.en.html?raw'),
  'password-reset': () => import('@bonbon-ui/email/templates/password-reset.en.html?raw'),
  receipt: () => import('@bonbon-ui/email/templates/receipt.en.html?raw'),
  'weekly-digest': () => import('@bonbon-ui/email/templates/weekly-digest.en.html?raw'),
  notification: () => import('@bonbon-ui/email/templates/notification.en.html?raw'),
};

const root = document.querySelector('#email');
const frame = root.querySelector('iframe');
const template = root.querySelector('bb-select');
const theme = root.querySelector('[data-theme-pick]');
const width = root.querySelector('[data-width-pick]');

// The page's own font files, so the preview asks no other server for them.
const fonts = [...document.styleSheets]
  .flatMap((sheet) => [...sheet.cssRules])
  .filter((rule) => rule instanceof CSSFontFaceRule)
  .map((rule) => rule.cssText)
  .join('\n');

async function draw() {
  const name = template.value;
  const { default: html } = await templates[name]();
  if (name !== template.value) return; // another email was picked meanwhile

  // An email follows the reader's system theme; the preview decides it instead.
  const dark = theme.value === 'dark';
  frame.srcdoc = html
    .replace('@media (prefers-color-scheme: dark)', dark ? '@media all' : '@media not all')
    .replaceAll('color-scheme: light dark', `color-scheme: ${theme.value}`)
    .replace(
      'name="color-scheme" content="light dark"',
      `name="color-scheme" content="${theme.value}"`,
    )
    .replace(/<link rel="stylesheet"[^>]*>/, `<base target="_blank"><style>${fonts}</style>`);
}

const fit = () => {
  const body = frame.contentDocument?.body;
  if (body) frame.style.blockSize = `${body.scrollHeight}px`;
};

frame.addEventListener('load', async () => {
  root.querySelector('[data-subject]').textContent = frame.contentDocument.title;
  fit();
  await frame.contentDocument.fonts.ready;
  fit();
});
new ResizeObserver(fit).observe(root);
template.addEventListener('change', draw);
theme.addEventListener('change', draw);
width.addEventListener('change', () => {
  frame.classList.toggle('email-phone', width.value === 'phone');
  fit();
});

await customElements.whenDefined('bb-select');
draw();
