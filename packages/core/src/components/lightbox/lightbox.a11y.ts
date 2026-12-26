/** Accessibility contract of bb-lightbox; consumed by the standards tooling (WP-50/WP-51). */
export const a11y = {
  pattern: 'Modal dialog (native dialog element) opened by links to pictures',
  keys: [
    { key: 'Enter', expect: 'on a link, opens its picture; on a button, activates it' },
    {
      key: 'ArrowRight',
      expect: 'shows the next picture (the previous one in right-to-left text)',
    },
    { key: 'ArrowLeft', expect: 'shows the previous picture (the next one in right-to-left text)' },
    { key: 'Home', expect: 'shows the first picture' },
    { key: 'End', expect: 'shows the last picture' },
    { key: 'Escape', expect: 'closes; the focus goes to the link of the picture last shown' },
    { key: 'Tab', expect: 'cycles focus inside the open lightbox (focus trap)' },
  ],
  roles: ['dialog', 'img', 'button', 'status'],
  aria: [
    'the picture takes the alternative text of the one in the link',
    'a status region reads the place and the text of the picture shown',
    'aria-disabled on the arrows at both ends',
    'swiping is an extra: the arrows and the keys do the same',
  ],
} as const;
