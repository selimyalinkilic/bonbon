/** The video package, for its own fixture page only. */
import '@bonbon-ui/video';

const film = new URL('../../docs/public/demo/boat.webm', import.meta.url).href;
for (const one of document.querySelectorAll<HTMLVideoElement>('video[data-film]')) one.src = film;
