/** The demos of the cropper page: one thing each. */
const box = (attributes: string, picture: string, alt: string) =>
  `<bb-cropper${attributes ? ` ${attributes}` : ''}>\n  <img src="/demo/${picture}.svg" alt="${alt}">\n</bb-cropper>`;

export const cropperDemos = {
  everything: box('', 'lake', 'A lake between mountains'),
  free: box('', 'blog-trail', 'A trail in the hills'),
  aspect: box('aspect="16/9"', 'blog-boots', 'Hiking boots'),
  face: box('shape="round" fixed', 'person-1', 'A portrait'),
};
