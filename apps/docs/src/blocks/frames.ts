/** The previews are pages of their own: tell them the theme of this page and give them their height. */
const root = document.documentElement;
const frames = [...document.querySelectorAll<HTMLIFrameElement>('iframe[data-block-frame]')];

const dress = (frame: HTMLIFrameElement): void => {
  const inner = frame.contentDocument?.documentElement;
  if (inner && root.dataset['theme']) inner.dataset['theme'] = root.dataset['theme'];
};
const start = (frame: HTMLIFrameElement): void => {
  dress(frame);
  const body = frame.contentDocument?.body;
  if (!body || !('fit' in frame.dataset)) return;
  new ResizeObserver(() => {
    frame.style.blockSize = `${body.offsetHeight}px`;
  }).observe(body);
};
for (const frame of frames) {
  frame.addEventListener('load', () => start(frame));
  if (frame.contentDocument?.readyState === 'complete') start(frame);
}
new MutationObserver(() => frames.forEach(dress)).observe(root, {
  attributeFilter: ['data-theme'],
});
