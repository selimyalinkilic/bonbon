export interface RovingFocusOptions {
  orientation?: 'horizontal' | 'vertical' | 'both';
  loop?: boolean;
  /** Return the focusable items, in order. Disabled items should be left out. */
  items: () => HTMLElement[];
  /** Direction lookup, so ArrowLeft/Right flip in RTL. */
  isRtl?: () => boolean;
}

/** Roving tabindex controller: one item has tabindex 0, arrows/Home/End move focus. */
export class RovingFocus {
  readonly #options: RovingFocusOptions;

  constructor(options: RovingFocusOptions) {
    this.#options = options;
  }

  /** Make `active` the only tab stop. */
  update(active?: HTMLElement): void {
    const items = this.#options.items();
    const current = active ?? items.find((i) => i.tabIndex === 0) ?? items[0];
    for (const item of items) item.tabIndex = item === current ? 0 : -1;
  }

  /** Handle a keydown on the group. Returns true when it moved focus. */
  handleKeydown(event: KeyboardEvent): boolean {
    const { orientation = 'horizontal', loop = true } = this.#options;
    const items = this.#options.items();
    if (items.length === 0) return false;
    const from = items.findIndex((i) => i === event.target || i.contains(event.target as Node));
    const rtl = this.#options.isRtl?.() ?? false;
    let delta = 0;
    let target = -1;
    const horizontal = orientation !== 'vertical';
    const vertical = orientation !== 'horizontal';
    switch (event.key) {
      case 'ArrowRight':
        if (horizontal) delta = rtl ? -1 : 1;
        break;
      case 'ArrowLeft':
        if (horizontal) delta = rtl ? 1 : -1;
        break;
      case 'ArrowDown':
        if (vertical) delta = 1;
        break;
      case 'ArrowUp':
        if (vertical) delta = -1;
        break;
      case 'Home':
        target = 0;
        break;
      case 'End':
        target = items.length - 1;
        break;
      default:
        return false;
    }
    if (delta !== 0) {
      const next = from + delta;
      target = loop
        ? (next + items.length) % items.length
        : Math.min(Math.max(next, 0), items.length - 1);
    }
    if (target < 0) return false;
    event.preventDefault();
    this.update(items[target]);
    items[target]!.focus();
    return true;
  }
}
