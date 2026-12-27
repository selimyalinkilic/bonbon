import { numberFormat } from '../../internal/intl.js';

export const UNITS = ['days', 'hours', 'minutes', 'seconds'] as const;
export type Unit = (typeof UNITS)[number];

const SECONDS: Readonly<Record<Unit, number>> = {
  days: 86400,
  hours: 3600,
  minutes: 60,
  seconds: 1,
};

/** The units of a list such as `hours minutes`, the largest first; all when it names none. */
export function parseUnits(text: string): Unit[] {
  const named = text.split(/[\s,]+/);
  const units = UNITS.filter((unit) => named.includes(unit));
  return units.length > 0 ? units : [...UNITS];
}

/** How many of each unit are left. The largest one takes all there is above it. */
export function split(seconds: number, units: readonly Unit[]): number[] {
  // Without seconds the last minute still counts: 0 is only shown at the end.
  const last = SECONDS[units.at(-1) ?? 'seconds'];
  let rest = Math.ceil(Math.max(0, seconds) / last) * last;
  return units.map((unit) => {
    const count = Math.floor(rest / SECONDS[unit]);
    rest -= count * SECONDS[unit];
    return count;
  });
}

/** The name of the unit as it is said after that number: `day`, `days`. */
export function nameOf(count: number, unit: Unit, lang: string): string {
  return numberFormat(lang, {
    style: 'unit',
    unit: unit.slice(0, -1),
    unitDisplay: 'long',
  })
    .formatToParts(count)
    .filter(({ type }) => type === 'unit')
    .map(({ value }) => value.trim())
    .join(' ');
}
