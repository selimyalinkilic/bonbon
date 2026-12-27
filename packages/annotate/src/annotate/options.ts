/** How to make the file. */
export interface AnnotateOptions {
  /** `image/png`, `image/jpeg` or `image/webp`. */
  type?: string;
  /** From 0 to 1, for JPEG and WebP. */
  quality?: number;
  /** Width of the result in pixels; that of the picture when empty. */
  width?: number;
}
