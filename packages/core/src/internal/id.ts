let counter = 0;

/**
 * Ids that match between the server and the client: they only depend on the creation order of
 * the elements in one tree. Call `resetIds()` before each server render.
 */
export function uniqueId(prefix = 'bb'): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

export function resetIds(): void {
  counter = 0;
}
