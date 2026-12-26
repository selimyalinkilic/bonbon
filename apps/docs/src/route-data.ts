/**
 * Three menus instead of one long one: the component pages list the components, the block pages the
 * blocks, all other pages the guides. `astro.config.mjs` defines them; this picks the one that belongs to the page.
 */
import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';

type Entry = StarlightRouteData['sidebar'][number];

const isSiteLink = (entry: Entry): boolean =>
  entry.type === 'link' && String(entry.attrs['class'] ?? '').includes('bb-mobile-only');

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const section = { components: 'Components', blocks: 'Blocks' }[route.id.split('/')[0] ?? ''];
  route.sidebar = route.sidebar.flatMap((entry): Entry[] => {
    // The page is marked in the menu itself, once.
    if (entry.type === 'link' && isSiteLink(entry)) return [{ ...entry, isCurrent: false }];
    if (entry.type === 'group' && ['Components', 'Blocks'].includes(entry.label))
      return entry.label === section ? entry.entries : [];
    return section ? [] : [entry];
  });
});
