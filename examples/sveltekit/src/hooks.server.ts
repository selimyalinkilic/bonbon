import type { Handle } from '@sveltejs/kit/hooks';

const MODES = ['light', 'dark', 'system'] as const;

/**
 * Cookie theme: `bb-theme-toggle` writes the `bb-theme` cookie, and this hook renders it into
 * `<html data-theme>` on the server so the first paint is already right with no script. A value that
 * is not a known mode is ignored and the page follows the OS preference.
 */
export const handle: Handle = ({ event, resolve }) => {
  const stored = event.cookies.get('bb-theme');
  const theme = MODES.find((mode) => mode === stored) ?? 'system';
  return resolve(event, {
    transformPageChunk: ({ html }) => html.replace('%bb.theme%', theme),
  });
};
