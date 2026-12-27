/**
 * The form as data. This file needs neither a browser nor Lit, so a server can read a stored form
 * with it and check an answer by the same rules.
 */

export type FieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'number'
  | 'date'
  | 'select'
  | 'radio'
  | 'checks'
  | 'checkbox'
  | 'heading';

/** One field. What does not fit its type is left out when the form is read. */
export interface Field {
  /** Key of the answer: letters, digits, `-` and `_`, starting with a letter. */
  name: string;
  type: FieldType;
  label: string;
  /** Text below the field. */
  help?: string;
  required?: boolean;
  /** For `text`, `textarea`, `email` and `number`. */
  placeholder?: string;
  /** For `select`, `radio` and `checks`. */
  options?: string[];
  /** For `number`. */
  min?: number;
  max?: number;
  /** Shown only while another field has this answer; `yes` for a checkbox. */
  showIf?: { field: string; is: string };
}

export interface Form {
  title?: string;
  /** Text of the button. */
  submit?: string;
  fields: Field[];
}

/** An answer: numbers for `number`, a list for `checks`, `true` or `false` for `checkbox`. */
export type Answer = string | number | boolean | string[] | null;
export type Answers = Record<string, Answer>;
/** What is wrong with an answer. */
export type Problem = 'required' | 'type' | 'option' | 'email' | 'date' | 'min' | 'max' | 'length';

export const TYPES: readonly FieldType[] = [
  'text',
  'textarea',
  'email',
  'number',
  'date',
  'select',
  'radio',
  'checks',
  'checkbox',
  'heading',
];
const LONGEST = 10_000;
/** More than anybody fills in; a stored form cannot stop the page. */
const MOST = 200;

export const hasOptions = (type: FieldType): boolean =>
  type === 'select' || type === 'radio' || type === 'checks';
export const hasPlaceholder = (type: FieldType): boolean =>
  type === 'text' || type === 'textarea' || type === 'email' || type === 'number';
/** Another field can depend on this one. */
export const canDecide = (type: FieldType): boolean => hasOptions(type) || type === 'checkbox';
export const isName = (name: unknown): name is string =>
  typeof name === 'string' && /^[a-z][\w-]{0,63}$/i.test(name);

const textOf = (value: unknown): string =>
  typeof value === 'string' ? value.slice(0, LONGEST) : '';

/** A name that is still free, such as `text-2`. */
export function freeName(fields: readonly Field[], type: string): string {
  const taken = new Set(fields.map((field) => field.name));
  let n = 1;
  while (taken.has(`${type}-${n}`)) n++;
  return `${type}-${n}`;
}

/** Whether `name` is shown only because of `other`, also over a third field. */
export function dependsOn(fields: readonly Field[], name: string, other: string): boolean {
  const seen = new Set<string>();
  for (let at: string | undefined = name; at && !seen.has(at);) {
    seen.add(at);
    const now: string = at;
    at = fields.find((field) => field.name === now)?.showIf?.field;
    if (at === other) return true;
  }
  return false;
}

function parseField(value: unknown): Field | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const from = value as Record<string, unknown>;
  const type = from['type'] as FieldType;
  if (!TYPES.includes(type) || !isName(from['name'])) return undefined;
  const field: Field = { name: from['name'], type, label: textOf(from['label']) };
  const help = textOf(from['help']);
  if (help) field.help = help;
  if (type !== 'heading' && from['required'] === true) field.required = true;
  const placeholder = textOf(from['placeholder']);
  if (placeholder && hasPlaceholder(type)) field.placeholder = placeholder;
  if (hasOptions(type)) {
    const options = Array.isArray(from['options']) ? from['options'] : [];
    field.options = [...new Set(options.map((one) => textOf(one).trim()).filter(Boolean))];
  }
  if (type === 'number')
    for (const key of ['min', 'max'] as const)
      if (Number.isFinite(from[key])) field[key] = from[key] as number;
  const rule = from['showIf'] as { field?: unknown; is?: unknown } | undefined;
  if (rule && isName(rule.field) && typeof rule.is === 'string')
    field.showIf = { field: rule.field, is: rule.is };
  return field;
}

/** Read a stored form, as JSON text or as an object. What is not part of a form is left out. */
export function parseForm(value: unknown): Form {
  let from = value;
  if (typeof value === 'string')
    try {
      from = JSON.parse(value);
    } catch {
      from = undefined;
    }
  const given = (from ?? {}) as { title?: unknown; submit?: unknown; fields?: unknown };
  const fields: Field[] = [];
  const names = new Set<string>();
  for (const one of Array.isArray(given.fields) ? given.fields.slice(0, MOST) : []) {
    const field = parseField(one);
    if (!field || names.has(field.name)) continue;
    names.add(field.name);
    fields.push(field);
  }
  const form: Form = { fields: dropRules(fields) };
  const title = textOf(given.title);
  const submit = textOf(given.submit);
  if (title) form.title = title;
  if (submit) form.submit = submit;
  return form;
}

/** Take away conditions that cannot come true: the field or its option is gone, or they turn in a circle. */
export function dropRules(fields: readonly Field[]): Field[] {
  const all = [...fields];
  all.forEach((field, index) => {
    if (!field.showIf) return;
    const { field: name, is } = field.showIf;
    const other = all.find((one) => one.name === name);
    const possible =
      other &&
      canDecide(other.type) &&
      (other.type === 'checkbox' ? is === 'yes' : other.options?.includes(is)) &&
      !dependsOn(all, name, field.name) &&
      name !== field.name;
    if (possible) return;
    const free = { ...field };
    delete free.showIf;
    all[index] = free;
  });
  return all;
}

/** The fields that these answers show, from top to bottom. */
export function visibleFields(form: Form, answers: Answers): Field[] {
  const byName = new Map(form.fields.map((field) => [field.name, field]));
  const shown = (field: Field, depth = 0): boolean => {
    if (!field.showIf) return true;
    const other = byName.get(field.showIf.field);
    // Behind a hidden field is a hidden field.
    if (!other || depth > MOST || !shown(other, depth + 1)) return false;
    const answer = Object.hasOwn(answers, other.name) ? answers[other.name] : undefined;
    if (other.type === 'checkbox') return answer === true;
    return Array.isArray(answer) ? answer.includes(field.showIf.is) : answer === field.showIf.is;
  };
  return form.fields.filter((field) => shown(field));
}

const isDate = (text: string): boolean => {
  const at = /^\d{4}-\d\d-\d\d$/.test(text) ? new Date(`${text}T00:00:00Z`) : undefined;
  return !!at && !Number.isNaN(at.getTime()) && at.toISOString().startsWith(text);
};

function problemOf(field: Field, answer: unknown): Problem | undefined {
  const { type } = field;
  const none =
    answer === undefined ||
    answer === null ||
    answer === false ||
    (typeof answer === 'string' && !answer.trim()) ||
    (Array.isArray(answer) && answer.length === 0);
  if (none) return field.required ? 'required' : undefined;
  if (type === 'checkbox') return answer === true ? undefined : 'type';
  if (type === 'number') {
    if (typeof answer !== 'number' || !Number.isFinite(answer)) return 'type';
    if (field.min !== undefined && answer < field.min) return 'min';
    if (field.max !== undefined && answer > field.max) return 'max';
    return undefined;
  }
  if (type === 'checks') {
    if (!Array.isArray(answer)) return 'type';
    return answer.every((one) => field.options?.includes(one as string)) ? undefined : 'option';
  }
  if (typeof answer !== 'string') return 'type';
  if (hasOptions(type)) return field.options?.includes(answer) ? undefined : 'option';
  if (answer.length > LONGEST) return 'length';
  if (type === 'email' && !/^[^\s@]+@[^\s@]+$/.test(answer)) return 'email';
  if (type === 'date' && !isDate(answer)) return 'date';
  return undefined;
}

/**
 * Check answers on the server. `answers` has only what the form asks for and shows, `problems`
 * says what is wrong with which field; it is empty when all is well.
 */
export function checkAnswers(
  form: Form,
  given: unknown,
): { answers: Answers; problems: Record<string, Problem> } {
  const from = (given && typeof given === 'object' ? given : {}) as Answers;
  const answers: Answers = {};
  const problems: Record<string, Problem> = {};
  for (const field of visibleFields(form, from)) {
    if (field.type === 'heading') continue;
    const answer = Object.hasOwn(from, field.name) ? from[field.name] : undefined;
    const problem = problemOf(field, answer);
    if (problem) problems[field.name] = problem;
    else if (answer !== undefined) answers[field.name] = answer;
  }
  return { answers, problems };
}
