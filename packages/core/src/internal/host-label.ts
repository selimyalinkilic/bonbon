import type { LitElement } from 'lit';

type Constructor<T = object> = abstract new (...args: any[]) => T; // eslint-disable-line @typescript-eslint/no-explicit-any

/**
 * Re-renders when `aria-label` changes on the host, so a component can pass `this.ariaLabel` on
 * to the element that takes the focus. The host itself has no role, and a name does not cross the
 * shadow boundary: without this an icon-only `<bb-button aria-label="…">` has no accessible name.
 */
export function HostLabelMixin<T extends Constructor<LitElement>>(Base: T): T {
  abstract class HostLabel extends Base {
    static properties = {
      ariaLabel: { type: String, attribute: 'aria-label', reflect: true },
    };
  }
  return HostLabel;
}
