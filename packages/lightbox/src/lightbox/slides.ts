/** What the links of a lightbox lead to. */
export interface Slide {
  link: HTMLAnchorElement;
  kind: 'image' | 'video' | 'embed';
  src: string;
  /** Its name: the text of the small picture, or of the link. */
  alt: string;
}

const VIDEO = /\.(mp4|m4v|webm|ogv|mov)$/i;
/** `javascript:` and the like never get into the viewer. */
const SAFE = /^(https?|blob|data|file):$/;

/** The player of a YouTube or Vimeo address, in the variant that sets no cookies before it plays. */
export function embedOf(address: string): string | undefined {
  const url = new URL(address);
  if (!/^https?:$/.test(url.protocol)) return undefined;
  const host = url.hostname.replace(/^(www|m)\./, '');
  const path = url.pathname.split('/').filter(Boolean);
  if (['youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host)) {
    const id =
      host === 'youtu.be'
        ? path[0]
        : ['embed', 'shorts', 'live'].includes(path[0] ?? '')
          ? path[1]
          : url.searchParams.get('v');
    if (!/^[\w-]{11}$/.test(id ?? '')) return undefined;
    const start = parseInt(url.searchParams.get('t') ?? url.searchParams.get('start') ?? '', 10);
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0${start > 0 ? `&start=${start}` : ''}`;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const at = path.findIndex((part) => /^\d+$/.test(part));
    if (at < 0) return undefined;
    // The address of an unlisted film ends with a key.
    const key = path[at + 1] ?? url.searchParams.get('h') ?? '';
    return `https://player.vimeo.com/video/${path[at]}?dnt=1${/^[0-9a-f]+$/.test(key) ? `&h=${key}` : ''}`;
  }
  return undefined;
}

export function slidesOf(host: Element): Slide[] {
  return [...host.querySelectorAll('a')].flatMap((link): Slide[] => {
    const image = link.querySelector('img');
    const type = link.dataset['type'];
    if (!SAFE.test(link.protocol) || !(image || type)) return [];
    const alt = image?.alt || link.textContent.trim();
    const embed = type === 'image' || type === 'video' ? undefined : embedOf(link.href);
    if (embed) return [{ link, kind: 'embed', src: embed, alt }];
    const video = type === 'video' || (type !== 'image' && VIDEO.test(link.pathname));
    return [{ link, kind: video ? 'video' : 'image', src: link.href, alt }];
  });
}
