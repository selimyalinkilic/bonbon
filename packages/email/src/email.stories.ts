// Preview of the built templates (run `pnpm -F @bonbon-ui/email build` first).
const files = import.meta.glob('../dist/templates/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const manifests = import.meta.glob<{ htmlFile: string; bytes: number; warnings: string[] }[]>(
  '../dist/manifest.json',
  { import: 'default', eager: true },
);

const NAMES = [
  'welcome',
  'verify-email',
  'password-reset',
  'receipt',
  'weekly-digest',
  'notification',
];

interface Args {
  template: string;
  locale: 'tr' | 'en';
  theme: 'light' | 'dark' | 'inverted';
  width: 600 | 375;
  showSource: boolean;
}

function source(args: Args): string | undefined {
  return files[`../dist/templates/${args.template}.${args.locale}.html`];
}

function render(args: Args): HTMLElement {
  const root = document.createElement('div');
  root.setAttribute('data-testid', 'email-preview');
  const markup = source(args);
  if (markup === undefined) {
    const p = document.createElement('p');
    p.textContent = 'Email templates are not built yet. Run the email package build first.';
    root.append(p);
    return root;
  }

  // The dark rules sit in a prefers-color-scheme block; inside an iframe that media query follows the
  // OS, so the preview rewrites it to always apply when the dark theme is chosen.
  const srcdoc =
    args.theme === 'dark'
      ? markup.replace('@media (prefers-color-scheme: dark)', '@media all')
      : markup;

  const frame = document.createElement('iframe');
  frame.title = `${args.template} (${args.locale}, ${args.theme}, ${args.width}px)`;
  frame.srcdoc = srcdoc;
  frame.width = String(args.width);
  frame.height = '900';
  frame.style.cssText = `border:2px solid #2b2640;max-width:100%;background:#fff;${
    args.theme === 'inverted' ? 'filter:invert(1) hue-rotate(180deg);' : ''
  }`;
  root.append(frame);

  const bytes = new Blob([markup]).size;
  const manifest = Object.values(manifests)[0]?.find(
    (m) => m.htmlFile === `templates/${args.template}.${args.locale}.html`,
  );
  const info = document.createElement('p');
  info.textContent = `Size: ${bytes} B. Warnings: ${manifest?.warnings.length ?? 0}.`;
  root.append(info);

  if (manifest && manifest.warnings.length > 0) {
    const list = document.createElement('ul');
    for (const w of manifest.warnings) {
      const li = document.createElement('li');
      li.textContent = w;
      list.append(li);
    }
    root.append(list);
  }

  if (args.showSource) {
    const pre = document.createElement('pre');
    pre.setAttribute('tabindex', '0');
    pre.style.cssText = 'max-height:320px;overflow:auto;font-size:12px;';
    pre.textContent = markup;
    root.append(pre);
  }
  return root;
}

export default {
  title: 'Email/Templates',
  parameters: { layout: 'padded' },
  args: { template: 'welcome', locale: 'tr', theme: 'light', width: 600, showSource: false },
  argTypes: {
    template: { control: 'select', options: NAMES },
    locale: { control: 'inline-radio', options: ['tr', 'en'] },
    theme: { control: 'inline-radio', options: ['light', 'dark', 'inverted'] },
    width: { control: 'inline-radio', options: [600, 375] },
    showSource: { control: 'boolean' },
  },
  render,
};

export const Playground = {};
export const Welcome = { args: { template: 'welcome' } };
export const VerifyEmail = { args: { template: 'verify-email' } };
export const PasswordReset = { args: { template: 'password-reset' } };
export const Receipt = { args: { template: 'receipt' } };
export const WeeklyDigest = { args: { template: 'weekly-digest' } };
export const Notification = { args: { template: 'notification' } };
export const DarkMode = { args: { theme: 'dark' } };
export const InvertedSimulation = { args: { theme: 'inverted' } };
export const Mobile = { args: { width: 375 } };
