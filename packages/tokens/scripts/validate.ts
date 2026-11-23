// Minimal JSON Schema (draft-07 subset) validator, so the token build needs no dependency.
// Supported keywords: type, enum, properties, required, additionalProperties,
// items, minItems, minLength, minimum, maximum, pattern, anyOf, $ref (local).

type Json = unknown;
type Schema = Record<string, unknown>;

export function validate(data: Json, schema: Schema, root: Schema = schema, path = '$'): string[] {
  const ref = schema['$ref'];
  if (typeof ref === 'string') {
    const target = ref
      .replace(/^#\//, '')
      .split('/')
      .reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], root);
    if (!target) return [`${path}: schema reference ${ref} cannot be resolved`];
    return validate(data, target as Schema, root, path);
  }

  const anyOf = schema['anyOf'] as Schema[] | undefined;
  if (anyOf && !anyOf.some((s) => validate(data, s, root, path).length === 0)) {
    return [`${path}: value ${JSON.stringify(data)} does not match any allowed shape`];
  }

  const errors: string[] = [];
  const enumValues = schema['enum'] as unknown[] | undefined;
  if (enumValues && !enumValues.includes(data)) {
    errors.push(
      `${path}: ${JSON.stringify(data)} is not one of ${enumValues.map((v) => JSON.stringify(v)).join(', ')}`,
    );
  }

  const type = schema['type'] as string | undefined;
  if (type) {
    const actual = data === null ? 'null' : Array.isArray(data) ? 'array' : typeof data;
    const ok = type === 'integer' ? Number.isInteger(data) : type === actual;
    if (!ok) return [...errors, `${path}: expected ${type}, got ${actual}`];
  }

  if (typeof data === 'string') {
    const min = schema['minLength'] as number | undefined;
    if (min !== undefined && data.length < min)
      errors.push(`${path}: must not be shorter than ${min} characters`);
    const pattern = schema['pattern'] as string | undefined;
    if (pattern && !new RegExp(pattern).test(data))
      errors.push(`${path}: "${data}" does not match ${pattern}`);
  }

  if (typeof data === 'number') {
    const min = schema['minimum'] as number | undefined;
    const max = schema['maximum'] as number | undefined;
    if (min !== undefined && data < min) errors.push(`${path}: ${data} is below ${min}`);
    if (max !== undefined && data > max) errors.push(`${path}: ${data} is above ${max}`);
  }

  if (Array.isArray(data)) {
    const min = schema['minItems'] as number | undefined;
    if (min !== undefined && data.length < min) errors.push(`${path}: needs at least ${min} items`);
    const items = schema['items'] as Schema | undefined;
    if (items)
      data.forEach((item, i) => errors.push(...validate(item, items, root, `${path}[${i}]`)));
  }

  if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
    const record = data as Record<string, unknown>;
    const props = (schema['properties'] ?? {}) as Record<string, Schema>;
    for (const key of (schema['required'] ?? []) as string[]) {
      if (!(key in record)) errors.push(`${path}: missing required key "${key}"`);
    }
    for (const [key, value] of Object.entries(record)) {
      const sub = props[key];
      if (sub) errors.push(...validate(value, sub, root, `${path}.${key}`));
      else if (schema['additionalProperties'] === false)
        errors.push(`${path}: unknown key "${key}"`);
    }
  }
  return errors;
}
