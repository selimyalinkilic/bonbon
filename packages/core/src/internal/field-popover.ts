import type { LitElement } from 'lit';

import { attachAnchor, supportsAnchorPositioning } from './anchor.js';
import { emitLifecycle } from './events.js';
import { setPopoverOpen } from './popover.js';

/** Opens a popover under the field it belongs to, places it and tells the host about it. */
export class FieldPopover {
  readonly #host: LitElement;
  readonly #name: string;
  #open = false;
  #stop: (() => void) | undefined;

  /** `name` is the part of the popover; the field is the part `field`. */
  constructor(host: LitElement, name: string) {
    this.#host = host;
    this.#name = name;
  }

  #part(name: string): HTMLElement | null {
    return this.#host.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`);
  }

  /** Once, after the first render. */
  setup(): void {
    if (!supportsAnchorPositioning()) this.#host.setAttribute('data-anchor', 'js');
    else this.#part(this.#name)?.style.setProperty('position-try-fallbacks', 'flip-block');
  }

  /** After every render. `ready` runs when the popover is in its place; true when it changed. */
  update(open: boolean, ready: () => void): boolean {
    const popover = this.#part(this.#name);
    const field = this.#part('field');
    if (!popover || !field || open === this.#open) return false;
    const host = this.#host;
    this.#open = open;
    if (open) {
      host.removeAttribute('data-positioned');
      setPopoverOpen(popover, true);
      if (host.hasAttribute('data-anchor')) popover.style.minInlineSize = `${field.offsetWidth}px`;
      emitLifecycle(host, 'bb-open');
      void attachAnchor(field, popover, { placement: 'bottom-start', offset: 6 }).then((stop) => {
        if (!this.#open) {
          stop();
          return;
        }
        this.#stop = stop;
        requestAnimationFrame(() => {
          const above = popover.getBoundingClientRect().top < field.getBoundingClientRect().top;
          host.setAttribute('data-side', above ? 'top' : 'bottom');
          host.setAttribute('data-positioned', '');
          ready();
        });
      });
    } else {
      this.#detach();
      setPopoverOpen(popover, false);
      emitLifecycle(host, 'bb-close');
    }
    return true;
  }

  #detach(): void {
    this.#stop?.();
    this.#stop = undefined;
  }

  disconnect(): void {
    this.#open = false;
    this.#detach();
  }
}
