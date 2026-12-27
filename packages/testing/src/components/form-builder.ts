/**
 * Playwright helper for `bb-form-builder` and `bb-form-view`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  fill(value: string): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export interface FormBuilderHandle {
  /** The `bb-form-builder` host. */
  readonly host: LocatorLike;
  readonly palette: LocatorLike;
  readonly canvas: LocatorLike;
  readonly settings: LocatorLike;
  readonly undo: LocatorLike;
  readonly redo: LocatorLike;
  readonly preview: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-form-builder` whose host has `data-testid="<testId>"`. */
export function formBuilder(page: PageLike, testId: string): FormBuilderHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    palette: part('palette'),
    canvas: part('canvas'),
    settings: part('settings'),
    undo: part('undo'),
    redo: part('redo'),
    preview: part('preview'),
    state: () => host.getAttribute('data-state'),
  };
}

export interface FormViewHandle {
  /** The `bb-form-view` host. */
  readonly host: LocatorLike;
  readonly form: LocatorLike;
  readonly title: LocatorLike;
  readonly submit: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-form-view` whose host has `data-testid="<testId>"`. */
export function formView(page: PageLike, testId: string): FormViewHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    form: part('form'),
    title: part('title'),
    submit: part('submit'),
    state: () => host.getAttribute('data-state'),
  };
}
