/** The blocks in the order of the menu. Every slug has `<slug>.html` and `.css` here, some a `.js`. */
export interface Block {
  slug: string;
  title: string;
  what: string;
}

export const blockGroups: { label: string; items: Block[] }[] = [
  {
    label: 'Marketing',
    items: [
      {
        slug: 'hero',
        title: 'Hero',
        what: 'The first thing visitors see: a promise, two buttons and a picture.',
      },
      { slug: 'features', title: 'Features', what: 'Three reasons, each with an icon.' },
      {
        slug: 'testimonials',
        title: 'Testimonials',
        what: 'What customers say, with rating and picture.',
      },
      {
        slug: 'pricing',
        title: 'Pricing',
        what: 'Three plans and a switch between monthly and yearly.',
      },
      {
        slug: 'questions',
        title: 'Questions',
        what: 'Answers that open one at a time, beside a way to ask more.',
      },
      {
        slug: 'not-found',
        title: 'Not found',
        what: 'The page for an address that does not exist.',
      },
    ],
  },
  {
    label: 'Account',
    items: [
      {
        slug: 'sign-in',
        title: 'Sign in',
        what: 'Email and password in a card, with the checks of the browser.',
      },
      { slug: 'sign-up', title: 'Sign up', what: 'A form beside what happens after it.' },
      {
        slug: 'settings',
        title: 'Settings',
        what: 'Profile, messages and the way out of an account.',
      },
    ],
  },
  {
    label: 'App',
    items: [
      {
        slug: 'dashboard',
        title: 'Dashboard',
        what: 'Sidebar, numbers, a table and the plan of the day.',
      },
    ],
  },
  {
    label: 'Shop',
    items: [
      {
        slug: 'cart',
        title: 'Basket',
        what: 'Lines with a number field and a total that follows them.',
      },
      {
        slug: 'checkout',
        title: 'Checkout',
        what: 'Address and card in two groups, with the steps above.',
      },
    ],
  },
];

/** The Starlight sidebar entries of the groups. */
export const blockSidebar = blockGroups.map(({ label, items }) => ({
  label,
  items: items.map(({ slug, title }) => ({ slug: `blocks/${slug}`, label: title })),
}));
