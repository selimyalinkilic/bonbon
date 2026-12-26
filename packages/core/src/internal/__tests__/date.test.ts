/** Unit tests for the day helpers. */
import { describe, expect, it } from 'vitest';

import {
  addDays,
  addMonths,
  asDay,
  asRange,
  parseDay,
  shortDay,
  weekday,
  weekStart,
} from '../date.js';

describe('days', () => {
  it('knows which days exist', () => {
    expect(['2024-02-29', '2026-02-29', '2026-13-01', '2026-1-1', 'x', ''].map(asDay)).toEqual([
      '2024-02-29',
      '',
      '',
      '',
      '',
      '',
    ]);
    expect(asRange('2026-12-05/2026-12-01')).toEqual(['2026-12-01', '2026-12-05']);
  });

  it('counts across months, years and summer time', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-01-31', -2)).toBe('2025-11-30');
    expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
    expect([weekday('2024-01-01'), weekday('2026-12-27')]).toEqual([1, 7]);
  });

  it('writes and reads the order of each language', () => {
    const cases: [string, string, string][] = [
      ['tr', '26.12.2026', '26122026'],
      ['en-US', '12/26/2026', '12262026'],
      ['en-GB', '26/12/2026', '26122026'],
      ['de', '26.12.2026', '26.12.26'],
      ['sv', '2026-12-26', '20261226'],
    ];
    for (const [lang, short, other] of cases) {
      expect(shortDay('2026-12-26', lang), lang).toBe(short);
      expect(parseDay(short, lang), lang).toBe('2026-12-26');
      expect(parseDay(other, lang), lang).toBe('2026-12-26');
    }
    expect(parseDay('1.2.2026', 'tr')).toBe('2026-02-01');
    expect(['31.2.2026', '12.2026', 'tomorrow', '1.1.202'].map((t) => parseDay(t, 'tr'))).toEqual([
      '',
      '',
      '',
      '',
    ]);
  });

  it('starts the week where the language does', () => {
    expect(['tr', 'de', 'en-US', 'en-GB', '??'].map(weekStart)).toEqual([1, 1, 7, 1, 1]);
  });
});
