/**
 * Anchor positioning: native CSS where it works, a lazily loaded Floating UI otherwise.
 * Anchor and floating element must live in the same shadow root.
 */
export const supportsAnchorPositioning = (): boolean =>
  typeof CSS !== 'undefined' && CSS.supports('anchor-name', '--bb-a');

export interface AnchorOptions {
  placement?:
    'top' | 'bottom' | 'left' | 'right' | 'top-start' | 'bottom-start' | 'top-end' | 'bottom-end';
  offset?: number;
  /** Called after each reposition of the JS fallback (never on the native path). */
  onPosition?: () => void;
}

/** Position `floating` relative to `anchor`. Returns a cleanup function. */
export async function attachAnchor(
  anchor: HTMLElement,
  floating: HTMLElement,
  options: AnchorOptions = {},
): Promise<() => void> {
  if (supportsAnchorPositioning()) {
    // Native path: the component's CSS positions with `position-anchor`; nothing to do in JS.
    return () => undefined;
  }
  const { computePosition, autoUpdate, flip, shift, offset } = await import('@floating-ui/dom');
  return autoUpdate(anchor, floating, () => {
    void computePosition(anchor, floating, {
      placement: options.placement ?? 'bottom',
      middleware: [offset(options.offset ?? 8), flip(), shift({ padding: 8 })],
    }).then(({ x, y }) => {
      floating.style.position = 'absolute';
      floating.style.inset = '0 auto auto 0';
      floating.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
      options.onPosition?.();
    });
  });
}
