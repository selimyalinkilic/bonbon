/**
 * What lies over a hidden part. A plain mosaic or blur keeps enough of the letters below to guess
 * them again. Here only the average color of each quarter is taken from the picture; the blocks
 * themselves come from a fixed pattern. What was there is not in the file any more.
 */
import type { Rect } from './marks.js';

export type Rgb = [red: number, green: number, blue: number];
/** Average colors: top left, top right, bottom left, bottom right. */
export type Corners = [Rgb, Rgb, Rgb, Rgb];

const GREY: Rgb = [128, 128, 128];
export const PLAIN: Corners = [GREY, GREY, GREY, GREY];
const SAMPLE = 32;

/** Average color of each quarter of a square of pixels. */
export function averages(pixels: ArrayLike<number>, side: number): Corners {
  const sums = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const from = (y * side + x) * 4;
      const sum = sums[(y * 2 >= side ? 2 : 0) + (x * 2 >= side ? 1 : 0)]!;
      const alpha = pixels[from + 3]! / 255;
      for (let c = 0; c < 3; c++) sum[c]! += pixels[from + c]! * alpha + 255 * (1 - alpha);
      sum[3]! += 1;
    }
  return sums.map((s) => [0, 1, 2].map((c) => Math.round(s[c]! / Math.max(1, s[3]!)))) as Corners;
}

/** How light a block is, from -1 to 1; it knows only its place. */
const speckle = (x: number, y: number): number => {
  const wave = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return (wave - Math.floor(wave)) * 2 - 1;
};

/** The pixels of the blocks, one for each. */
export function blocks(
  corners: Corners,
  columns: number,
  rows: number,
): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(columns * rows * 4);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < columns; x++) {
      const [h, v] = [(x + 0.5) / columns, (y + 0.5) / rows];
      const light = speckle(x, y) * 26;
      for (let c = 0; c < 3; c++) {
        const top = corners[0][c]! * (1 - h) + corners[1][c]! * h;
        const bottom = corners[2][c]! * (1 - h) + corners[3][c]! * h;
        out[(y * columns + x) * 4 + c] = top * (1 - v) + bottom * v + light;
      }
      out[(y * columns + x) * 4 + 3] = 255;
    }
  return out;
}

/** A small canvas with one pixel for each block, to be drawn large without smoothing. */
export function cover(image: HTMLImageElement, box: Rect, unit: number): HTMLCanvasElement {
  const small = document.createElement('canvas');
  small.width = small.height = SAMPLE;
  let corners = PLAIN;
  if (box.width >= 1 && box.height >= 1) {
    const to = small.getContext('2d', { willReadFrequently: true })!;
    to.drawImage(image, box.x, box.y, box.width, box.height, 0, 0, SAMPLE, SAMPLE);
    try {
      corners = averages(to.getImageData(0, 0, SAMPLE, SAMPLE).data, SAMPLE);
    } catch {
      // A picture of another domain cannot be read; it is covered in grey.
    }
  }
  const cell = unit * 3;
  const count = (length: number) => Math.min(80, Math.max(2, Math.round(length / cell)));
  const canvas = document.createElement('canvas');
  canvas.width = count(box.width);
  canvas.height = count(box.height);
  canvas
    .getContext('2d')!
    .putImageData(
      new ImageData(blocks(corners, canvas.width, canvas.height), canvas.width, canvas.height),
      0,
      0,
    );
  return canvas;
}
