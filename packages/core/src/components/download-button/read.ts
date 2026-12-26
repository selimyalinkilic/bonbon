/** Where the file comes from when it needs more than an address, such as a header. */
export type DownloadSource = (signal: AbortSignal) => Promise<Response | Blob>;

/** The body as one Blob; tells the part that is there when the server gave the size. */
export async function readAll(response: Response, progress: (part: number) => void): Promise<Blob> {
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`.trim());
  const total = Number(response.headers.get('content-length'));
  // The size is that of the packed file, the bytes that arrive are unpacked.
  if (!response.body || !total || response.headers.has('content-encoding')) return response.blob();
  const chunks: BlobPart[] = [];
  let size = 0;
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
    progress(Math.min(1, size / total));
  }
  return new Blob(chunks, { type: response.headers.get('content-type') ?? '' });
}

/** The name in `content-disposition`, or the last part of the address. */
export function fileName(response: Response): string {
  const header = response.headers.get('content-disposition') ?? '';
  const long = /filename\*\s*=\s*utf-8''([^;]+)/i.exec(header)?.[1];
  const short = /filename\s*=\s*(?:"([^"]*)"|([^;]+))/i.exec(header);
  const last = /([^/?#]+)(?:[?#]|$)/.exec(response.url.replace(/^\w+:\/\/[^/]*/, ''))?.[1];
  const encoded = long ?? (short ? undefined : last);
  try {
    if (encoded) return decodeURIComponent(encoded.trim());
  } catch {
    return encoded ?? '';
  }
  return (short?.[1] ?? short?.[2] ?? '').trim();
}
