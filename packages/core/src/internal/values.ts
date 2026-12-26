/** The parts of a `value` that holds several with commas between, each of them once. */
export const splitValues = (value: string): string[] => [
  ...new Set(
    value
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean),
  ),
];

/** `value` with `part` added, or without it when it was there. */
export const toggleValue = (value: string, part: string): string => {
  const parts = splitValues(value);
  return (parts.includes(part) ? parts.filter((p) => p !== part) : [...parts, part]).join(',');
};

/** What a form gets from several values: one entry each, like a native multiple select. */
export const formValues = (name: string, values: string[]): FormData => {
  const data = new FormData();
  if (name) for (const value of values) data.append(name, value);
  return data;
};
