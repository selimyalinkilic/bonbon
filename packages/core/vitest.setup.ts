/**
 * Runs in every browser test page before the test files.
 * Vitest's tester page ships with `<html lang="en">`; Bonbon's default language is Turkish
 * (`closestLang` falls back to `tr` only when no ancestor has a `lang`), so tests that do not set
 * a `lang` themselves would get English strings. Drop the attribute to match a bare document.
 */
document.documentElement.removeAttribute('lang');
