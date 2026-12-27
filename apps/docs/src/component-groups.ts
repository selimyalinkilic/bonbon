/**
 * The groups of the component pages, for the sidebar and the overview. `gen-docs.ts` fails when an
 * element is neither here nor in `parts`.
 */
export const groups: { label: string; items: string[] }[] = [
  {
    label: 'Actions',
    items: [
      'button',
      'copy-button',
      'download-button',
      'toolbar',
      'toggle-group',
      'menu',
      'context-menu',
      'command',
      'theme-toggle',
    ],
  },
  {
    label: 'Text inputs',
    items: [
      'input',
      'textarea',
      'number-field',
      'masked-input',
      'password-input',
      'pin-input',
      'phone-input',
      'tag-input',
      'field-group',
    ],
  },
  {
    label: 'Selection',
    items: [
      'select',
      'combobox',
      'country-select',
      'checkbox',
      'radio-group',
      'switch',
      'segmented',
      'slider',
      'range-slider',
      'rating',
    ],
  },
  {
    label: 'Pickers',
    items: ['calendar', 'date-picker', 'time-picker', 'color-picker', 'file-drop', 'signature'],
  },
  {
    label: 'Navigation',
    items: [
      'navbar',
      'sidebar',
      'tabs',
      'breadcrumbs',
      'pagination',
      'stepper',
      'scrollspy',
      'footer',
    ],
  },
  { label: 'Overlays', items: ['dialog', 'drawer', 'popover', 'hover-card', 'tooltip', 'tour'] },
  {
    label: 'Feedback',
    items: ['alert', 'toast', 'progress', 'skeleton', 'loading-dots', 'empty-state'],
  },
  {
    label: 'Content',
    items: [
      'card',
      'list',
      'table',
      'stat',
      'timeline',
      'chat-bubble',
      'tree',
      'sortable',
      'board',
      'accordion',
      'carousel',
      'audio',
      'countdown',
      'qr-code',
      'code',
      'compare',
      'avatar',
      'avatar-group',
      'badge',
      'indicator',
      'chip',
      'kbd',
      'icon',
      'divider',
    ],
  },
  { label: 'Fun', items: ['celebrate', 'sticker', 'marquee'] },
];

/**
 * Elements that only work inside another one. They are explained on the page of that component and
 * are not in the menu; their own page holds the API only, a second copy of the demo says nothing.
 */
export const parts: Record<string, { of: string; what: string }> = {
  'tour-step': { of: 'tour', what: 'One stop: the part it is about, a heading and a text.' },
  'board-column': {
    of: 'board',
    what: 'One column: a heading, the number of cards and the cards.',
  },
  'timeline-item': { of: 'timeline', what: 'One event: its marker, time, heading and text.' },
  'list-item': {
    of: 'list',
    what: 'One row: text, a link with `href`, or a button with `interactive`.',
  },
  'footer-group': { of: 'footer', what: 'A column of links under a small heading.' },
  option: { of: 'select', what: 'One choice in the list. The combobox uses the same element.' },
  radio: { of: 'radio-group', what: 'One choice: the round button with its label.' },
  segment: { of: 'segmented', what: 'One choice in the row.' },
  'menu-item': { of: 'menu', what: 'One line of the menu: an action, or a setting to turn on.' },
  tab: { of: 'tabs', what: 'The button in the row at the top. It chooses what is shown.' },
  'tab-panel': {
    of: 'tabs',
    what: 'The content below the row. Only the panel with the `value` of the chosen tab is visible.',
  },
  step: { of: 'stepper', what: 'One step: its number, heading and description.' },
  'toast-region': {
    of: 'toast',
    what: 'The corner of the screen that holds the messages. `toast()` adds it for you.',
  },
  'tree-item': { of: 'tree', what: 'One entry. Entries inside it fold away.' },
  'sidebar-item': { of: 'sidebar', what: 'One entry: a link, or a button without `href`.' },
  'sidebar-group': { of: 'sidebar', what: 'Entries under a small heading.' },
  'accordion-item': { of: 'accordion', what: 'One section: a heading that opens its content.' },
};

/** `date-picker` is "Date picker": the `bb-` prefix belongs to the code, not to the name. */
export const nameOf = (slug: string): string =>
  slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll('-', ' ');

/** The Starlight sidebar entries of the groups. */
export const sidebarGroups = groups.map(({ label, items }) => ({
  label,
  items: items.map((slug) => ({ slug: `components/${slug}`, label: nameOf(slug) })),
}));
