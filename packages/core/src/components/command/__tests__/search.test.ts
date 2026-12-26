/** Unit tests for the search of bb-command. */
import { describe, expect, it } from 'vitest';

import { search, type Command } from '../search.js';

const command = (text: string, group = '', keywords = ''): Command => ({
  element: undefined as unknown as HTMLElement,
  text,
  group,
  keywords,
});
const ALL = [
  command('Open file', 'File'),
  command('New file', 'File', 'create'),
  command('Dark theme', 'View', 'night'),
  command('Profile', 'You'),
  command('İstanbul', 'Cities'),
];
const found = (query: string, lang = 'en') => search(ALL, query, lang).map(({ text }) => text);

describe('search', () => {
  it('keeps everything in its order without a query', () => {
    expect(found(' ')).toEqual(ALL.map(({ text }) => text));
  });

  it('puts the best first and keeps groups together', () => {
    expect(found('file')).toEqual(['Open file', 'New file', 'Profile']);
    expect(found('new')).toEqual(['New file']);
    expect(found('file op')).toEqual(['Open file']);
    expect(found('night')).toEqual(['Dark theme']);
    expect(found('create open')).toEqual([]);
    expect(found('istanbul', 'tr')).toEqual(['İstanbul']);
  });
});
