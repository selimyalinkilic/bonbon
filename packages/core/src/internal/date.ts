/**
 * Days as ISO text (`2026-12-26`), which sorts and compares as it is. Everything counts in UTC, so
 * a change to summer time cannot move a day.
 */
const DAY = 86_400_000;
const pad = (n: number, length = 2) => String(n).padStart(length, '0');

export const iso = (year: number, month: number, day: number): string =>
  `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

const fromTime = (time: number): string => new Date(time).toISOString().slice(0, 10);
const toTime = (day: string): number => Date.parse(`${day}T00:00:00Z`);

/** The text as a day, or `''` when there is no such day (`2026-02-30`). */
export function asDay(text: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return '';
  const time = toTime(text);
  return Number.isNaN(time) || fromTime(time) !== text ? '' : text;
}

/** Today where the visitor is. */
export function today(): string {
  const now = new Date();
  return iso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export const addDays = (day: string, days: number): string => fromTime(toTime(day) + days * DAY);

/** Same day of another month; the last day when that month is shorter. */
export function addMonths(day: string, months: number): string {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  const index = year * 12 + month - 1 + months;
  const y = Math.floor(index / 12);
  const m = (index % 12) + 1;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return iso(y, m, Math.min(date, last));
}

/** 1 = Monday to 7 = Sunday. */
export const weekday = (day: string): number => new Date(toTime(day)).getUTCDay() || 7;

const formats = new Map<string, Intl.DateTimeFormat>();

/** `day` in words of `lang`. */
export function formatDay(day: string, lang: string, options: Intl.DateTimeFormatOptions): string {
  const key = `${lang}|${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    const all = { ...options, timeZone: 'UTC', calendar: 'gregory' };
    try {
      format = new Intl.DateTimeFormat(lang, all);
    } catch {
      format = new Intl.DateTimeFormat('en', all);
    }
    formats.set(key, format);
  }
  return format.format(toTime(day));
}

/** First day of the week in `lang`: 1 = Monday to 7 = Sunday. */
export function weekStart(lang: string): number {
  try {
    const locale = new Intl.Locale(lang) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const first = (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay;
    if (first) return first;
    // Firefox does not tell: the large places that start on Sunday.
    return /^(US|CA|MX|BR|JP|IL|KR|TW|HK|IN)$/.test(locale.maximize().region ?? '') ? 7 : 1;
  } catch {
    return 1;
  }
}

const NUMERIC: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };

/** The short form people type: `26.12.2026` in Turkish, `12/26/2026` in American English. */
export const shortDay = (day: string, lang: string): string => formatDay(day, lang, NUMERIC);

/** Order of the parts in `lang`, for example `dmy`. */
function order(lang: string): string {
  const parts = shortDay('2033-11-22', lang).match(/\d+/g) ?? [];
  return parts.map((part) => (part === '22' ? 'd' : part === '11' ? 'm' : 'y')).join('');
}

/** Read a day the way people type it in `lang`; `''` when it is none. Two digits mean 20xx. */
export function parseDay(text: string, lang: string): string {
  const typed = text.trim();
  if (/^\d{4}-/.test(typed)) return asDay(typed);
  const parts = /^\d{8}$/.test(typed)
    ? order(lang) === 'ymd'
      ? [typed.slice(0, 4), typed.slice(4, 6), typed.slice(6)]
      : [typed.slice(0, 2), typed.slice(2, 4), typed.slice(4)]
    : (typed.match(/\d+/g) ?? []);
  if (parts.length !== 3) return '';
  const at = order(lang);
  const get = (part: string) => parts[at.indexOf(part)] ?? '';
  const year = get('y');
  if (year.length !== 4 && year.length !== 2) return '';
  return asDay(
    iso(Number(year) + (year.length === 2 ? 2000 : 0), Number(get('m')), Number(get('d'))),
  );
}

/** Two days of a range, `2026-12-01/2026-12-05`, the earlier one first. */
export function asRange(text: string): [string, string] {
  const [a = '', b = ''] = text.split('/').map(asDay);
  return a && b && b < a ? [b, a] : [a, b];
}
