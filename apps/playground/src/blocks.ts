/** One block of the docs: `?name=pricing&kind=html`, `react`, `vue`, `svelte`, `angular` or `solid`. */
import { createElement, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createApp, type Component } from 'vue';

import { angular, react, solid, svelte, vue } from 'virtual:bb-blocks';

const html = import.meta.glob<string>('../../docs/src/blocks/*.html', {
  query: '?raw',
  import: 'default',
});
const css = import.meta.glob('../../docs/src/blocks/*.css');
const js = import.meta.glob('../../docs/src/blocks/*.js');

const query = new URLSearchParams(location.search);
const name = query.get('name') ?? 'pricing';
const app = document.querySelector<HTMLElement>('#app')!;
const path = (type: string) => `../../docs/src/blocks/${name}.${type}`;

await css[path('css')]?.();
switch (query.get('kind')) {
  case 'react': {
    const [Block] = Object.values(await react[name]!()) as ComponentType[];
    flushSync(() => createRoot(app).render(createElement(Block!)));
    break;
  }
  case 'vue': {
    const block = (await vue[name]!()) as { default: Component };
    createApp(block.default).mount(app);
    break;
  }
  case 'svelte': {
    const { mount } = await import('svelte');
    const block = (await svelte[name]!()) as { default: Parameters<typeof mount>[0] };
    mount(block.default, { target: app });
    break;
  }
  case 'solid': {
    const { render } = await import('@solidjs/web');
    const [block] = Object.values(await solid[name]!()) as Parameters<typeof render>[0][];
    render(block!, app);
    break;
  }
  case 'angular': {
    // The packages are compiled in part; the rest happens here, which the CLI does while it builds.
    await import('@angular/compiler');
    const { bootstrapApplication } = await import('@angular/platform-browser');
    const [Block] = Object.values(await angular[name]!()) as Parameters<
      typeof bootstrapApplication
    >[0][];
    app.append(document.createElement(`app-${name}`));
    await bootstrapApplication(Block!);
    break;
  }
  default:
    app.append(
      ...new DOMParser().parseFromString(await html[path('html')]!(), 'text/html').body.childNodes,
    );
    await js[path('js')]?.();
}
app.dataset['ready'] = '';
