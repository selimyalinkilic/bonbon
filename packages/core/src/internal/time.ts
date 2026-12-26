/** Times of the day as `HH:MM`, without a date and so without a time zone. */

const two = (n: number): string => String(n).padStart(2, '0');

export const toTime = (hour: number, minute: number): string => `${two(hour)}:${two(minute)}`;

/** `HH:MM` when the text is one, otherwise empty. Seconds are dropped. */
export function asTime(text: string): string {
  return /^(?:[01]\d|2[0-3]):[0-5]\d(?=$|:)/.exec(text.trim())?.[0] ?? '';
}

const at = (time: string): Date => new Date(`2026-01-01T${time}:00Z`);

/** Whether the language writes AM and PM. */
export function hasHalves(lang: string): boolean {
  return new Intl.DateTimeFormat(lang, { hour: 'numeric' }).resolvedOptions().hour12 === true;
}

/** The time as it is written in the language. */
export function formatTime(time: string, lang: string, halves: boolean): string {
  return (
    new Intl.DateTimeFormat(lang, {
      hour: halves ? 'numeric' : '2-digit',
      minute: '2-digit',
      hourCycle: halves ? 'h12' : 'h23',
      numberingSystem: 'latn',
      timeZone: 'UTC',
    })
      .format(at(time))
      // Some browsers put a narrow space before PM, others and the server do not.
      .replace(/\s/g, ' ')
  );
}

/** The words for before and after noon. */
export function halfNames(lang: string): [string, string] {
  const name = (time: string) =>
    new Intl.DateTimeFormat(lang, { hour: 'numeric', hourCycle: 'h12', timeZone: 'UTC' })
      .formatToParts(at(time))
      .find((part) => part.type === 'dayPeriod')?.value ?? '';
  return [name('09:00'), name('21:00')];
}

/** Reads `9`, `930`, `9.30`, `21:30` and `9:30 pm`; empty when it is no time. */
export function parseTime(text: string, lang: string): string {
  const plain = text.trim().toLocaleLowerCase(lang);
  const found = /^\D*?(\d{1,2})(?:\s*[:.,h ]\s*(\d{1,2})|(\d{2}))?(?!\d)/.exec(plain);
  if (!found) return '';
  let hour = Number(found[1]);
  const minute = Number(found[2] ?? found[3] ?? 0);
  const word = plain.replace(/[\d\s:.,]/g, '');
  const [am, pm] = halfNames(lang).map((name) =>
    name.toLocaleLowerCase(lang).replace(/[\s.]/g, ''),
  );
  const late = !!word && (word === pm || /^p/.test(word));
  const early = !!word && !late && (word === am || /^a/.test(word));
  if ((late || early) && (hour < 1 || hour > 12)) return '';
  if (late) hour = (hour % 12) + 12;
  if (early) hour %= 12;
  return hour < 24 && minute < 60 ? toTime(hour, minute) : '';
}
