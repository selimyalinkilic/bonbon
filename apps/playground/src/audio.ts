/** The recording of the fixture page of bb-audio. */
const tune = new URL('../../docs/public/demo/tune.flac', import.meta.url).href;
for (const one of document.querySelectorAll<HTMLAudioElement>('audio[data-tune]')) one.src = tune;
