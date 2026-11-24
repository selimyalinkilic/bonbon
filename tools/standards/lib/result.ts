/** Outcome of one standards helper. */
export interface Result {
  pass: boolean;
  failures: string[];
}

export const result = (failures: string[]): Result => ({ pass: failures.length === 0, failures });
