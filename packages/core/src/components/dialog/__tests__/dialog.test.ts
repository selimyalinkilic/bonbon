/**
 * Unit tests for bb-dialog, run in a real browser by Vitest browser mode.
 *
 * - One `describe` per behaviour group; `it` names what the user or the DOM observes.
 * - Render through `fixture()`, then `await el.updateComplete` before reading the DOM.
 * - Reach internals only through the shadow root's stable `part` attribute, never CSS classes.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';

import type { BbDialog } from '../class.js';
import '../index.js';
import '../../tooltip/index.js';

/** Whether the browser knows the `command` / `commandfor` invoker attributes. */
const supportsCommands = 'command' in HTMLButtonElement.prototype;

/** Mount markup, wait for the first render, and return the typed dialog element. */
async function fixture(markup: string): Promise<BbDialog> {
  const host = document.createElement('div');
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BbDialog>('bb-dialog');
  if (!el) throw new Error('fixture: no bb-dialog in markup');
  await el.updateComplete;
  return el;
}

/** A shadow part of the dialog (`part="backdrop"`, `part="close"`, ...). */
function part(el: BbDialog, name: string): HTMLElement {
  const found = el.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  if (!found) throw new Error(`fixture: no part "${name}"`);
  return found;
}

/** The native `<dialog>` inside the shadow root. */
function nativeDialog(el: BbDialog): HTMLDialogElement {
  const found = el.shadowRoot?.querySelector<HTMLDialogElement>('dialog');
  if (!found) throw new Error('fixture: no native dialog');
  return found;
}

/** The `data-testid` of the deepest focused element, looking through open shadow roots. */
function focusedTestId(): string | null {
  let el: Element | null = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el?.getAttribute('data-testid') ?? null;
}

/** Resolve with the next occurrence of an event on the target. */
function nextEvent(target: EventTarget, name: string): Promise<Event> {
  return new Promise((resolve) => target.addEventListener(name, resolve, { once: true }));
}

/** Record the reasons of `bb-request-close`; with `cancel` every request is prevented. */
function recordCloseRequests(el: BbDialog, cancel = false): string[] {
  const reasons: string[] = [];
  el.addEventListener('bb-request-close', (event) => {
    reasons.push((event as CustomEvent<{ reason: string }>).detail.reason);
    if (cancel) event.preventDefault();
  });
  return reasons;
}

const withTrigger = (dialogMarkup: string): string =>
  `<button type="button" id="trigger">Open</button>${dialogMarkup}`;

const plain = withTrigger(
  `<bb-dialog id="d" data-testid="d" label="Confirm deletion">
     <p>This entry will be deleted for good.</p>
     <button type="button" data-testid="inner">See the details</button>
     <button type="button" slot="footer" data-testid="cancel" commandfor="d" command="--close">Cancel</button>
     <button type="button" slot="footer" data-testid="confirm">Delete</button>
   </bb-dialog>`,
);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('focus return', () => {
  it('does not pop up the tooltip of a mouse-clicked trigger when the dialog closes', async () => {
    const host = document.createElement('div');
    host.innerHTML = `<bb-tooltip><button type="button" id="trigger">Open</button><span slot="content">Tip</span></bb-tooltip>
      <bb-dialog id="d" data-testid="d" label="Window"><p>Content</p></bb-dialog>`;
    document.body.append(host);
    const el = host.querySelector<BbDialog>('bb-dialog');
    const tip = host.querySelector<HTMLElement & { open: boolean }>('bb-tooltip');
    if (!el || !tip) throw new Error('fixture: markup missing');
    const trigger = document.getElementById('trigger');
    trigger?.addEventListener('click', () => el.show());
    await el.updateComplete;
    await userEvent.click(trigger as HTMLElement);
    await vi.waitFor(() => expect(el.open).toBe(true));
    // The pointer leaves the trigger, so only the returning focus could open the tooltip.
    await userEvent.hover(document.documentElement);
    await vi.waitFor(() => expect(tip.open).toBe(false));
    const closed = nextEvent(el, 'bb-after-close');
    el.close();
    await closed;
    // Focus went back to the trigger, but a tooltip shows only for keyboard-style focus.
    expect(document.activeElement).toBe(trigger);
    await new Promise((r) => setTimeout(r, 300));
    expect(tip.open).toBe(false);
  });
});

describe('bb-dialog open state', () => {
  it('starts closed and opens as a modal dialog when shown', async () => {
    const el = await fixture(plain);
    expect(el.open).toBe(false);
    expect(el.getAttribute('data-state')).toBe('closed');
    expect(nativeDialog(el).open).toBe(false);

    el.show();
    await el.updateComplete;
    expect(el.getAttribute('data-state')).toBe('open');
    expect(nativeDialog(el).open).toBe(true);
    expect(nativeDialog(el).matches(':modal')).toBe(true);
  });

  it('opens without the modal layer when non-modal', async () => {
    const el = await fixture(
      withTrigger(
        '<bb-dialog data-testid="d" non-modal label="Side panel"><p>Note</p></bb-dialog>',
      ),
    );
    el.show();
    await el.updateComplete;
    expect(nativeDialog(el).open).toBe(true);
    expect(nativeDialog(el).matches(':modal')).toBe(false);
  });

  it('emits bb-open when it is shown', async () => {
    const el = await fixture(plain);
    const opened = nextEvent(el, 'bb-open');
    el.show();
    await el.updateComplete;
    await opened;
    expect(el.open).toBe(true);
  });
});

describe('focus', () => {
  it('moves focus to the first control inside the dialog when it opens', async () => {
    const el = await fixture(plain);
    el.show();
    await el.updateComplete;
    expect(focusedTestId()).toBe('d__close');
  });

  // The trap is the platform's: Tab may move on to the browser's own UI (focus then reads as
  // nothing in headless), but never to the page behind the modal.
  it('Tab from the last control never lands on the page behind the dialog', async () => {
    const el = await fixture(plain);
    el.show();
    await el.updateComplete;
    document.querySelector<HTMLElement>('[data-testid="confirm"]')?.focus();
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement?.id).not.toBe('trigger');
  });

  it('Shift+Tab from the first control never lands on the page behind the dialog', async () => {
    const el = await fixture(plain);
    el.show();
    await el.updateComplete;
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    expect(document.activeElement?.id).not.toBe('trigger');
  });

  it('returns focus to the element that was focused before opening, after the close', async () => {
    const el = await fixture(plain);
    const trigger = document.getElementById('trigger') as HTMLButtonElement;
    trigger.focus();
    el.show();
    await el.updateComplete;
    const after = nextEvent(el, 'bb-after-close');
    el.close();
    await after;
    expect(document.activeElement).toBe(trigger);
  });
});

describe('close requests', () => {
  it('close() asks with reason api and closes when nothing cancels', async () => {
    const el = await fixture(plain);
    const reasons = recordCloseRequests(el);
    el.show();
    await el.updateComplete;
    expect(el.close()).toBe(true);
    expect(reasons).toEqual(['api']);
    expect(el.open).toBe(false);
  });

  it('Escape asks with reason escape', async () => {
    const el = await fixture(plain);
    const reasons = recordCloseRequests(el);
    el.show();
    await el.updateComplete;
    await userEvent.keyboard('{Escape}');
    expect(reasons).toEqual(['escape']);
    expect(el.open).toBe(false);
  });

  it('the close button asks with reason close-button', async () => {
    const el = await fixture(plain);
    const reasons = recordCloseRequests(el);
    el.show();
    await el.updateComplete;
    part(el, 'close').click();
    expect(reasons).toEqual(['close-button']);
    expect(el.open).toBe(false);
  });

  it('a click on the backdrop asks with reason backdrop', async () => {
    const el = await fixture(plain);
    const reasons = recordCloseRequests(el);
    el.show();
    await el.updateComplete;
    part(el, 'backdrop').click();
    expect(reasons).toEqual(['backdrop']);
    expect(el.open).toBe(false);
  });

  it('preventDefault keeps the dialog open for every reason', async () => {
    const el = await fixture(plain);
    const reasons = recordCloseRequests(el, true);
    el.show();
    await el.updateComplete;

    expect(el.close()).toBe(false);
    await userEvent.keyboard('{Escape}');
    part(el, 'close').click();
    part(el, 'backdrop').click();

    expect(reasons).toEqual(['api', 'escape', 'close-button', 'backdrop']);
    expect(el.open).toBe(true);
    expect(el.getAttribute('data-state')).toBe('open');
  });

  it('non-dismissible hides the close button and ignores Escape and the backdrop', async () => {
    const el = await fixture(
      withTrigger(
        '<bb-dialog data-testid="d" non-dismissible label="Required"><p>Please update</p></bb-dialog>',
      ),
    );
    const reasons = recordCloseRequests(el);
    el.show();
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[part~="close"]')).toBeNull();
    await userEvent.keyboard('{Escape}');
    part(el, 'backdrop').click();
    expect(reasons).toEqual([]);
    expect(el.open).toBe(true);
  });
});

describe('exit layout', () => {
  /** Wait for the given number of animation frames. */
  const frames = async (count: number) => {
    for (let i = 0; i < count; i++) await new Promise((r) => requestAnimationFrame(r));
  };

  it('keeps the panel centred at its own size while the exit runs, it only scales a little', async () => {
    // Slow, fixed motion so the exit is long enough to sample (the unit test page has no tokens).
    const el = await fixture(plain);
    el.style.setProperty('--bb-dur', '600ms');
    el.style.setProperty('--bb-dur-exit', '600ms');
    el.style.setProperty('--bb-distance', '8px');
    el.show();
    await el.updateComplete;
    await Promise.all(
      nativeDialog(el)
        .getAnimations({ subtree: true })
        .map((a) => a.finished),
    );
    const panel = part(el, 'panel');
    const open = panel.getBoundingClientRect();
    const center = (r: DOMRect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });

    el.close();
    await el.updateComplete;
    await frames(3);
    // The native dialog stays displayed through the exit; the panel is mid-transition here.
    expect(nativeDialog(el).open).toBe(false);
    const during = panel.getBoundingClientRect();
    expect(during.width, 'width during the exit').toBeGreaterThan(open.width * 0.9);
    expect(during.width).toBeLessThanOrEqual(open.width + 1);
    expect(during.height, 'height during the exit').toBeGreaterThan(open.height * 0.9);
    expect(during.height, 'the panel must not stretch to the grid cell').toBeLessThanOrEqual(
      open.height + 1,
    );
    expect(Math.abs(center(during).x - center(open).x), 'horizontal centre').toBeLessThan(12);
    expect(Math.abs(center(during).y - center(open).y), 'vertical centre').toBeLessThan(12);
  });
});

describe('exit and entrance events', () => {
  it('bb-after-close comes after bb-close and only once the exit animation is done', async () => {
    const el = await fixture(plain);
    const order: string[] = [];
    let runningAtAfterClose = -1;
    el.addEventListener('bb-close', () => order.push('bb-close'));
    el.addEventListener('bb-after-close', () => {
      order.push('bb-after-close');
      runningAtAfterClose = nativeDialog(el)
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === 'running').length;
    });
    el.show();
    await el.updateComplete;

    const after = nextEvent(el, 'bb-after-close');
    el.close();
    await after;

    expect(order).toEqual(['bb-close', 'bb-after-close']);
    expect(runningAtAfterClose).toBe(0);
  });

  it('stays open when it is shown again right after closing', async () => {
    const el = await fixture(plain);
    el.show();
    await el.updateComplete;
    const native = el.shadowRoot!.querySelector('dialog')!;
    // The platform reports the close in a later task, when the dialog is already open again.
    const reported = new Promise((resolve) =>
      native.addEventListener('close', resolve, { once: true }),
    );
    el.close();
    await el.updateComplete;
    el.show();
    await reported;
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(native.open).toBe(true);
  });

  it('bb-after-open follows bb-open', async () => {
    const el = await fixture(plain);
    const order: string[] = [];
    el.addEventListener('bb-open', () => order.push('bb-open'));
    el.addEventListener('bb-after-open', () => order.push('bb-after-open'));
    const after = nextEvent(el, 'bb-after-open');
    el.show();
    await el.updateComplete;
    await after;
    expect(order).toEqual(['bb-open', 'bb-after-open']);
  });
});

describe('commandfor and command', () => {
  it.skipIf(!supportsCommands)('a button with command --show opens the dialog', async () => {
    const el = await fixture(
      withTrigger(
        '<button type="button" id="opener" commandfor="d" command="--show">Open</button><bb-dialog id="d" data-testid="d" label="Window"><p>Content</p></bb-dialog>',
      ),
    );
    document.getElementById('opener')?.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(nativeDialog(el).open).toBe(true);
  });

  it.skipIf(!supportsCommands)(
    'a button with command --close closes it with reason api',
    async () => {
      const el = await fixture(plain);
      const reasons = recordCloseRequests(el);
      el.show();
      await el.updateComplete;
      document.querySelector<HTMLButtonElement>('[data-testid="cancel"]')?.click();
      expect(reasons).toEqual(['api']);
      expect(el.open).toBe(false);
    },
  );
});
