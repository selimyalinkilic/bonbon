/** Bars a waveform is drawn with. */
export const BARS = 56;

/** The numbers of `peaks`, from 0 to 1; anything that is none is left out. */
export function parsePeaks(text: string): number[] {
  return text
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite)
    .map((peak) => Math.min(1, Math.max(0, peak)));
}

/** The loudest of each of `count` equal parts, the loudest of all being 1. */
export function toPeaks(samples: ArrayLike<number>, count = BARS): number[] {
  const size = samples.length / count;
  if (size === 0) return [];
  const peaks = Array.from({ length: count }, (_, i) => {
    let most = 0;
    const end = Math.max(Math.floor((i + 1) * size), Math.floor(i * size) + 1);
    for (let at = Math.floor(i * size); at < end; at += 1)
      most = Math.max(most, Math.abs(samples[at] ?? 0));
    return most;
  });
  const top = Math.max(...peaks);
  return top > 0 ? peaks.map((peak) => Math.round((peak / top) * 100) / 100) : peaks;
}

/** Listen through a file for its peaks. The browser has to be allowed to read it (CORS). */
export async function readPeaks(url: string, signal: AbortSignal): Promise<number[]> {
  const response = await fetch(url, { signal });
  if (!response.ok) return [];
  // A low rate is plenty for a picture and keeps a long recording small.
  const context = new OfflineAudioContext(1, 1, 8000);
  const audio = await context.decodeAudioData(await response.arrayBuffer());
  return toPeaks(audio.getChannelData(0));
}
