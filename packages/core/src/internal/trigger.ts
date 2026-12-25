interface MaybeLit extends HTMLElement {
  updateComplete?: Promise<unknown>;
}

/**
 * The element that takes the focus for `trigger`: the native control inside an open shadow root
 * (`bb-button`), or the trigger itself. ARIA states must sit there, a host without a role is not
 * announced.
 */
export async function focusTarget(trigger: HTMLElement): Promise<HTMLElement> {
  if (trigger.localName.includes('-')) {
    await customElements.whenDefined(trigger.localName);
    await (trigger as MaybeLit).updateComplete;
  }
  return trigger.shadowRoot?.querySelector<HTMLElement>('button, a[href]') ?? trigger;
}
