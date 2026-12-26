/** The demos of the lightbox page: one thing each. */
const ALT = {
  lake: 'A lake between hills',
  coffee: 'A cup of coffee on a table',
  'shop-kettle': 'A kettle with a long neck',
  'shop-mug': 'A tall mug',
  'shop-winter': 'A blue bag of coffee',
  'shop-grinder': 'A hand grinder',
  'shop-cup': 'A blue cup',
  'shop-morning': 'An orange bag of coffee',
} as const;
type Name = keyof typeof ALT;

const img = (name: Name) => `<img src="/demo/${name}.svg" alt="${ALT[name]}" width="150" />`;
const link = (name: Name, more = '') => `  <a href="/demo/${name}.svg"${more}>${img(name)}</a>`;
const box = (attributes: string, ...links: string[]) =>
  `<bb-lightbox ${attributes}>\n${links.join('\n')}\n</bb-lightbox>`;
const row = (...names: Name[]) => names.map((name) => link(name));

export const lightboxDemos = {
  pictures: box(
    'label="From the shop"',
    link('coffee', ' data-caption="In the cup"'),
    link('shop-kettle', ' data-caption="Pours slowly"'),
    link('shop-mug'),
  ),
  video: box(
    'label="A morning"',
    `  <a href="/demo/boat.webm" data-captions="/demo/boat.vtt" data-caption="The lake at seven">
    <img src="/demo/lake.svg" alt="A boat crosses the lake" width="150" />
  </a>`,
  ),
  embed: box(
    'label="Films"',
    `  <a href="https://www.youtube.com/watch?v=aqz-KE-bpKQ" data-type="embed">Big Buck Bunny on YouTube</a>`,
    `  <a href="https://vimeo.com/1084537" data-type="embed">Big Buck Bunny on Vimeo</a>`,
  ),
  autoplay: box(
    'label="Slideshow" autoplay loop interval="3000"',
    ...row('shop-winter', 'shop-morning', 'shop-cup'),
  ),
  slideshow: box(
    'label="Slideshow with a button" slideshow',
    ...row('shop-cup', 'shop-grinder', 'shop-kettle'),
  ),
  zoom: box('label="Look closer" zoom', ...row('shop-grinder', 'lake')),
  thumbnails: box(
    'label="Everything we have" thumbnails',
    ...row('shop-winter', 'shop-morning', 'shop-cup', 'shop-kettle', 'shop-grinder', 'shop-mug'),
  ),
  slide: box(
    'label="One after the other" effect="slide" loop',
    ...row('shop-mug', 'coffee', 'lake'),
  ),
  drag: box(
    'label="With the finger only" drag="touch" no-pull-close',
    ...row('coffee', 'shop-mug', 'lake'),
  ),
  fullscreen: box('label="The whole screen" fullscreen', ...row('lake', 'coffee')),
  download: box('label="To take with you" download', ...row('shop-morning', 'coffee')),
  button: `<bb-button onclick="this.nextElementSibling.show()">Show 3 pictures</bb-button>
${box('label="Behind a button"', ...row('coffee', 'lake', 'shop-kettle')).replaceAll('<a ', '<a hidden ')}`,
  everything: box(
    'label="All of it"',
    link('lake', ' data-caption="The lake behind the roastery"'),
    `  <a href="/demo/boat.webm" data-captions="/demo/boat.vtt" data-caption="The same lake at seven">
    <img src="/demo/lake.svg" alt="A boat crosses the lake" width="150" />
  </a>`,
    link('coffee', ' data-caption="In the cup"'),
    link('shop-kettle'),
  ),
};
