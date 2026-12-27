/** The previews are pages of their own: tell them the theme of this page and give them their size. */
const root = document.documentElement;
const frames = [...document.querySelectorAll<HTMLIFrameElement>('iframe[data-block-frame]')];

const dress = (frame: HTMLIFrameElement): void => {
  const inner = frame.contentDocument?.documentElement;
  if (inner && root.dataset['theme']) inner.dataset['theme'] = root.dataset['theme'];
};

/**
 * As large as the card allows, in the middle. A tall block starts at the top and is cut off below;
 * one without a margin of its own, such as a dashboard, fills the card from edge to edge.
 */
const place = (frame: HTMLIFrameElement, card: HTMLElement, body: HTMLElement): void => {
  const block = body.querySelector<HTMLElement>(':scope > :first-child');
  if (!block) return;
  const { clientWidth: width, clientHeight: height } = card;
  // A closed dialog has no box.
  const boxes = [...block.children]
    .map((child) => child.getBoundingClientRect())
    .filter((box) => box.width > 0);
  const left = Math.min(...boxes.map((box) => box.left));
  const top = Math.min(...boxes.map((box) => box.top));
  const wide = Math.max(...boxes.map((box) => box.right)) - left;
  const tall = Math.max(...boxes.map((box) => box.bottom)) - top;
  const page = frame.offsetWidth;
  let scale = width / page;
  let x = 0;
  let y = 0;
  if (left > 0) {
    scale = Math.min((width * 0.9) / wide, Math.max((height * 0.86) / tall, scale * 0.78), 0.6);
    x = (width - wide * scale) / 2 - left * scale;
    y = Math.max((height - tall * scale) / 2, height * 0.07) - top * scale;
  }
  frame.style.blockSize = `${body.offsetHeight}px`;
  frame.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  frame.toggleAttribute('data-placed', true);
};

const start = (frame: HTMLIFrameElement): void => {
  const body = frame.contentDocument?.body;
  // An empty page comes first while a lazy frame waits.
  if (!body?.dataset['block']) return;
  dress(frame);
  // A whole page keeps the height of its frame and scrolls in it.
  if (frame.hasAttribute('data-whole')) return;
  const card = frame.closest<HTMLElement>('.blk-thumb');
  const watch = new ResizeObserver(() => {
    if (card) place(frame, card, body);
    else frame.style.blockSize = `${body.offsetHeight}px`;
  });
  watch.observe(body);
  if (card) watch.observe(card);
};
for (const frame of frames) {
  frame.addEventListener('load', () => start(frame));
  if (frame.contentDocument?.readyState === 'complete') start(frame);
}
new MutationObserver(() => frames.forEach(dress)).observe(root, {
  attributeFilter: ['data-theme'],
});
