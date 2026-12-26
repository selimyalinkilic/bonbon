/**
 * Runs in every browser test page before the test files.
 * Vitest's tester page ships with `<html lang="en">`. Drop the attribute to match a bare document,
 * where `closestLang` finds no `lang` and falls back to English.
 */
document.documentElement.removeAttribute('lang');
