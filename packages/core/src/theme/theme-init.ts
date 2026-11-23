/**
 * Applies a stored theme preference before first paint: reads `localStorage['bb-theme']` and sets
 * `data-theme` on `<html>`. `themeInitScript` is the minified source for inlining in `<head>`
 * (SSR frameworks); importing this module applies it directly in the browser.
 * Keep `themeInitScript` at or below 400 bytes.
 */
export const themeInitScript =
  "try{var t=localStorage.getItem('bb-theme');t&&document.documentElement.setAttribute('data-theme',t)}catch(e){}";

export function applyStoredTheme(): void {
  try {
    const stored = localStorage.getItem('bb-theme');
    if (stored) document.documentElement.setAttribute('data-theme', stored);
  } catch {
    // Storage can be blocked; the OS preference (pure CSS) still applies.
  }
}

if (typeof document !== 'undefined') applyStoredTheme();
