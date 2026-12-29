/**
 * Four menus instead of one long one: the pages of components, blocks and templates list their own
 * kind, all other pages the guides. `astro.config.mjs` defines the menus; this picks the right one.
 */
import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';

import { pageTitle, shareImage, structuredData } from './seo.ts';

type Entry = StarlightRouteData['sidebar'][number];

const isSiteLink = (entry: Entry): boolean =>
  entry.type === 'link' && String(entry.attrs['class'] ?? '').includes('bb-mobile-only');

function describe(route: StarlightRouteData, site: URL): void {
  const { title, description = '' } = route.entry.data;
  const full = pageTitle(route.id, title);
  const image = shareImage(route.id);
  const meta = (key: 'name' | 'property', name: string, content: string) =>
    ({ tag: 'meta', attrs: { [key]: name, content }, content: '' }) as const;

  for (const entry of route.head) {
    if (entry.tag === 'title') entry.content = full;
    if (entry.tag !== 'meta') continue;
    if (entry.attrs?.['property'] === 'og:title') entry.attrs['content'] = full;
    if (entry.attrs?.['property'] === 'og:type' && image.name === 'home')
      entry.attrs['content'] = 'website';
  }
  route.head.push(
    meta('property', 'og:image', new URL(`/share/${image.name}.png`, site).href),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', image.alt),
  );
  if (image.name === 'home')
    route.head.push({
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      content: structuredData(site.href, description),
    });
}

export const onRequest = defineRouteMiddleware(({ locals, site, url }) => {
  const route = locals.starlightRoute;
  describe(route, site ?? url);
  const section = { components: 'Components', blocks: 'Blocks', templates: 'Templates' }[
    route.id.split('/')[0] ?? ''
  ];
  route.sidebar = route.sidebar.flatMap((entry): Entry[] => {
    // The page is marked in the menu itself, once.
    if (entry.type === 'link' && isSiteLink(entry)) return [{ ...entry, isCurrent: false }];
    if (entry.type === 'group' && ['Components', 'Blocks', 'Templates'].includes(entry.label))
      return entry.label === section ? entry.entries : [];
    return section ? [] : [entry];
  });
});
