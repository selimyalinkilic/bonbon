/** The demos of the video page: one thing each. */
const film = (attributes = '', inside = '') =>
  `  <video src="/demo/boat.webm" poster="/demo/lake.svg" controls playsinline${attributes}>${inside}</video>`;
const track = (code: string, name: string, more = '') =>
  `\n    <track kind="captions" src="/demo/boat${code === 'en' ? '' : `.${code}`}.vtt" srclang="${code}" label="${name}"${more} />`;
const box = (attributes: string, inside: string) =>
  `<bb-video ${attributes}>\n${inside}\n</bb-video>`;

const languages = `${track('en', 'English')}${track('de', 'Deutsch')}\n  `;

export const videoDemos = {
  everything: box('label="The lake at seven"', film('', languages)),
  plain: box('label="A boat on the lake"', film()),
  captions: box('label="With captions"', film('', `${track('en', 'English', ' default')}\n  `)),
  speed: box('label="Faster and slower" speed skip="2"', film()),
  silent: box('label="By itself" no-volume', film(' autoplay muted loop')),
};
