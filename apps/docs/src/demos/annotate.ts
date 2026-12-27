/** The demos of the annotate page: one thing each. */
const box = (attributes: string) =>
  `<bb-annotate${attributes ? ` ${attributes}` : ''}>\n  <img src="/demo/screenshot.svg" alt="An order in a shop" width="960" height="560">\n</bb-annotate>`;

export const annotateDemos = {
  everything: box(''),
  few: box('tools="arrow text hide" label="Show us the problem"'),
  shown: box('readonly label="The order with notes"'),
};

/** What the first picture starts with, and what the one to look at shows. */
export const annotateMarks = [
  {
    type: 'box',
    points: [
      [478, 346],
      [576, 390],
    ],
    color: 'red',
    size: 2,
  },
  {
    type: 'arrow',
    points: [
      [380, 452],
      [476, 396],
    ],
    color: 'red',
    size: 2,
  },
  { type: 'text', points: [[290, 440]], color: 'red', size: 1, text: 'Wrong total' },
  {
    type: 'hide',
    points: [
      [640, 212],
      [840, 248],
    ],
    color: 'red',
    size: 2,
  },
  { type: 'number', points: [[48, 150]], color: 'blue', size: 2 },
  { type: 'number', points: [[620, 150]], color: 'blue', size: 2 },
];
