import type { Block } from '../blocks/index.ts';

/** Whole pages in the order of the menu. Every slug has `<slug>.html`, `.css` and `.js` here. */
export const templates: Block[] = [
  {
    slug: 'landing',
    title: 'Landing page',
    what: 'A coffee shop introduces itself: promise, reasons, prices, questions and a newsletter.',
  },
  {
    slug: 'store',
    title: 'Store',
    what: 'Goods with search and filters, a basket at the side and the checkout.',
  },
  {
    slug: 'admin',
    title: 'Admin panel',
    what: 'Numbers of the day, orders with search and paging, customers and settings.',
  },
];

/** The Starlight sidebar entries. */
export const templateSidebar = templates.map(({ slug, title }) => ({
  slug: `templates/${slug}`,
  label: title,
}));
