const MODES = ['light', 'dark', 'system'] as const;

/**
 * Cookie theme: `bb-theme-toggle` writes the `bb-theme` cookie, this plugin reads it on the server
 * and renders `<html data-theme>` so the first paint is already right with no script. A value that
 * is not a known mode is ignored and the page follows the OS preference.
 */
export default defineNuxtPlugin(() => {
  const stored = useCookie('bb-theme');
  const theme = MODES.find((mode) => mode === stored.value) ?? 'system';
  useHead({ htmlAttrs: { lang: 'en', 'data-theme': theme } });
});
