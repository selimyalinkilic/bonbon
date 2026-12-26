/**
 * Playwright helper for `bb-file-drop`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  focus(): Promise<void>;
  textContent(): Promise<string | null>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type FileDropState = 'valid' | 'invalid';

export interface FileDropHandle {
  /** The `bb-file-drop` host. */
  readonly host: LocatorLike;
  readonly field: LocatorLike;
  readonly label: LocatorLike;
  /** The native input inside the shadow root. */
  readonly input: LocatorLike;
  readonly description: LocatorLike;
  readonly error: LocatorLike;
  readonly list: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<FileDropState | null>;
  isInvalid(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  errorText(): Promise<string>;
  /** The row of the file at `index`, counted from 0. */
  file(index: number): LocatorLike;
  remove(index: number): Promise<void>;
}

/** Wrap the `bb-file-drop` whose host has `data-testid="<testId>"`. */
export function fileDrop(page: PageLike, testId: string): FileDropHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    field: part('field'),
    label: part('label'),
    input: part('input'),
    description: part('description'),
    error: part('error'),
    list: part('list'),
    state: async () => (await host.getAttribute('data-state')) as FileDropState | null,
    isInvalid: async () => (await host.getAttribute('data-state')) === 'invalid',
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    errorText: async () => ((await part('error').textContent()) ?? '').trim(),
    file: (index) => part(`file-${index}`),
    remove: (index) => part(`remove-${index}`).click(),
  };
}
