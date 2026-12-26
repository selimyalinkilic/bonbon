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
      { slug: 'team', title: 'Team', what: 'The people of the company with picture and task.' },
      { slug: 'logos', title: 'Logos', what: 'The names of customers in a quiet row.' },
      {
        slug: 'contact',
        title: 'Contact',
        what: 'Ways to reach you beside a form that says thank you.',
      },
      { slug: 'newsletter', title: 'Newsletter', what: 'One field, one button and a promise.' },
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
      {
        slug: 'password',
        title: 'Forgotten password',
        what: 'Asks for the email and says that the link is on its way.',
      },
      {
        slug: 'code',
        title: 'Code',
        what: 'Six numbers from the phone, with a pause before a new code.',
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
      { slug: 'chat', title: 'Chat', what: 'People on one side, the conversation on the other.' },
      {
        slug: 'notifications',
        title: 'Notifications',
        what: 'What is new, with a filter and one button for all.',
      },
      {
        slug: 'table',
        title: 'Table',
        what: 'Search, filter, choose and turn the pages of a long list.',
      },
      {
        slug: 'files',
        title: 'Files',
        what: 'Drop files, find them in a list and see the room left.',
      },
      {
        slug: 'empty',
        title: 'Empty page',
        what: 'The first visit, when there is nothing to show yet.',
      },
    ],
  },
  {
    label: 'Shop',
    items: [
      {
        slug: 'products',
        title: 'Products',
        what: 'Goods with picture, price and a button for the basket.',
      },
      {
        slug: 'product',
        title: 'Product',
        what: 'Pictures that open large, sizes and the way into the basket.',
      },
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
      {
        slug: 'tracking',
        title: 'Order on its way',
        what: 'Where the parcel is, what is in it and its number.',
      },
    ],
  },
];

/** The Starlight sidebar entries of the groups. */
export const blockSidebar = blockGroups.map(({ label, items }) => ({
  label,
  items: items.map(({ slug, title }) => ({ slug: `blocks/${slug}`, label: title })),
}));
