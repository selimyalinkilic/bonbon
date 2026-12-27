/** The part that is cut out, in pixels of the picture after it was turned and flipped. */
export interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Degrees to the right: 0, 90, 180 or 270. */
  turn: number;
  /** Mirrored left to right, after the turn. */
  flip: boolean;
}

/** How to make the file. */
export interface CropOptions {
  /** `image/png`, `image/jpeg` or `image/webp`. */
  type?: string;
  /** From 0 to 1, for JPEG and WebP. */
  quality?: number;
  /** Width of the result in pixels; as many as were cut out when empty. */
  width?: number;
}
