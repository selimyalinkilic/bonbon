import { generateHydrationScript, renderToString } from '@solidjs/web';

import { App } from './App';

/** Render the app; `head` carries what Solid wants in <head> (its resources) and the hydration script is added in front. */
export function render(): { html: string; head: string } {
  let head = '';
  const html = renderToString(() => <App />, {
    onHead: (value) => {
      head = value;
    },
  });
  return { html, head: generateHydrationScript() + head };
}
