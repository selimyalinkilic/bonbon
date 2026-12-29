/**
 * Visitor statistics with Google Analytics, only on the public site and only after a yes. Before
 * that, and after a no, nothing is loaded from Google and no cookie is set.
 */
const ID = 'G-X3LCLSZP86';
const HOSTS = ['bonbonui.dev', 'www.bonbonui.dev'];
const KEY = 'bb-stats';
const MONTHS_13 = 60 * 60 * 24 * 395;

export type Answer = 'yes' | 'no';
type Global = typeof globalThis & { dataLayer?: unknown[] } & Record<string, unknown>;
const page = globalThis as Global;

/** Previews and copies of the site neither ask nor count. */
export const counted = (): boolean => HOSTS.includes(location.hostname);

export function answer(): Answer | undefined {
  // A browser that says "do not share" has answered.
  if ((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl) return 'no';
  try {
    const value = localStorage.getItem(KEY);
    return value === 'yes' || value === 'no' ? value : undefined;
  } catch {
    return 'no';
  }
}

// Google's script reads the `arguments` object itself, an array is ignored.
function gtag(..._: unknown[]): void {
  // eslint-disable-next-line prefer-rest-params
  (page.dataLayer ??= []).push(arguments);
}

let started = false;
export function start(): void {
  page[`ga-disable-${ID}`] = false;
  if (started) return;
  started = true;
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('js', new Date());
  gtag('config', ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: MONTHS_13,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(script);
}

function stop(): void {
  page[`ga-disable-${ID}`] = true;
  const names = document.cookie.split('; ').map((cookie) => cookie.split('=')[0]!);
  for (const name of names.filter((one) => one === '_ga' || one.startsWith('_ga_')))
    for (const domain of ['', '; domain=.bonbonui.dev'])
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
}

export function decide(value: Answer): void {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // Without storage the question comes again on the next page.
  }
  if (value === 'yes') start();
  else stop();
}

/** Somebody took code along: the closest thing to a download that the site can see. */
export function copied(code: string): void {
  if (!started || page[`ga-disable-${ID}`]) return;
  const install = /^\s*(npm|npx|pnpm|yarn|bun)\s/.test(code);
  gtag('event', 'copy_code', { kind: install ? 'install' : 'code' });
}
