/** The lightbox package, for its own fixture page only. */
import '@bonbon-ui/lightbox';

const film = new URL('../../docs/public/demo/boat.webm', import.meta.url).href;
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-film]')) link.href = film;
