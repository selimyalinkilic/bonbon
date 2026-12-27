import 'bonbon-ui/button';
import 'bonbon-ui/checkbox';
import 'bonbon-ui/input';
import { BonbonElement, emitChange, FormControlMixin } from 'bonbon-ui/internal';
import 'bonbon-ui/number-field';
import 'bonbon-ui/select';
import 'bonbon-ui/sortable';
import 'bonbon-ui/textarea';
import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';

import { fieldOf } from '../form-view/fields.js';
import { fieldStyles } from '../form-view/fields.styles.js';
import '../form-view/index.js';
import {
  canDecide,
  dependsOn,
  dropRules,
  freeName,
  hasOptions,
  hasPlaceholder,
  isName,
  parseForm,
  TYPES,
  type Field,
  type FieldType,
  type Form,
} from '../schema.js';

import { strings } from './form-builder.strings.js';
import { styles } from './form-builder.styles.js';

const ICONS: Record<FieldType | 'undo' | 'redo', string> = {
  text: 'M3 8h18v8H3zM7 10.5v3',
  textarea: 'M4 6h16M4 10h16M4 14h16M4 18h9',
  email: 'M3 6h18v12H3zM3 7l9 7 9-7',
  number: 'M9 4L7 20M17 4l-2 16M4 9h17M3 15h17',
  date: 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5',
  select: 'M3 7h18v10H3zM14 11l2 2 2-2',
  radio: 'M12 4a8 8 0 1 0 .01 0zM12 10a2 2 0 1 0 .01 0z',
  checks: 'M4 5l1.5 1.5L8 4M11 6h9M4 12l1.5 1.5L8 11M11 13h9M4 19l1.5 1.5L8 18M11 20h9',
  checkbox: 'M4 4h16v16H4zM8 12l3 3 5-6',
  heading: 'M6 5v14M18 5v14M6 12h12',
  undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3',
  redo: 'M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h3',
};
/** From this width on the settings stand beside the form; below it they open under their field. */
const WIDE = 820;
/** A pointer that travels less than this only clicked. */
const CLICK = 6;
/** No field can have this name. */
const ALWAYS = '-always';

export type { FieldType };

type Valued = HTMLElement & { value: string };

/**
 * Lets people put a form together: add fields, set them up, change their order and try it.
 *
 * @tag bb-form-builder
 * @summary Editor in which people build a form from fields by clicking or dragging; its value is JSON that `bb-form-view` shows.
 * @state idle | active
 * @testid-part palette canvas settings undo redo preview
 * @motion a field that is dragged in shows where it will land
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name; the JSON is sent under it
 * @attr {boolean} disabled - The form can be seen, not changed
 * @csspart palette - The fields to choose from
 * @csspart canvas - The form
 * @csspart settings - The settings of the chosen field, or of the form
 * @csspart undo - The button that takes a step back
 * @csspart redo - The button that takes it again
 * @csspart preview - The button that shows the form as others see it
 * @fires {Event} input - The user changed the form
 * @fires {Event} change - The user changed the form
 */
export class BbFormBuilder extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, fieldStyles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    label: { type: String },
    types: { type: String },
    _chosen: { state: true },
    _options: { state: true },
    _keyError: { state: true },
    _wide: { state: true },
    _trying: { state: true },
    _worked: { state: true },
    _drop: { state: true },
    _dragging: { state: true },
    _said: { state: true },
  };

  /** The form as JSON, for `bb-form-view` and your database. */
  declare value: string;
  /** Accessible name. */
  declare label: string;
  /** The fields to offer, such as `text email checkbox`; all of them when empty. */
  declare types: string;
  declare _chosen: number;
  /** The choices as they are typed, with empty lines. */
  declare _options: string;
  declare _keyError: string;
  declare _wide: boolean;
  declare _trying: boolean;
  declare _worked: boolean;
  /** Where the dragged field would land, or -1. */
  declare _drop: number;
  /** The type that is dragged in. */
  declare _dragging: FieldType | '';
  declare _said: string;

  #form: Form = { fields: [] };
  /** The value the form stands for, to tell a new one from our own. */
  #written = '';
  #default: string | undefined;
  #past: Form[] = [];
  #future: Form[] = [];
  /** What the last step changed; typing on in one field is one step. */
  #last = '';
  #sizes: ResizeObserver | undefined;
  #drag: AbortController | undefined;
  #dragged = false;
  /** Cards keep their element when their field gets another name. */
  readonly #keys = new Map<string, number>();
  #nextKey = 0;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.types = '';
    this._chosen = -1;
    this._options = '';
    this._keyError = '';
    this._wide = false;
    this._trying = false;
    this._worked = false;
    this._drop = -1;
    this._dragging = '';
    this._said = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#default ??= this.value;
    if (isServer) return;
    this.#sizes ??= new ResizeObserver(([entry]) => {
      this._wide = entry!.contentRect.width >= WIDE;
    });
    this.#sizes.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#sizes?.disconnect();
    this.#stop();
  }

  override onFormReset(): void {
    this.value = this.#default ?? '';
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  /** One step back. */
  undo(): void {
    this.#step(this.#past, this.#future);
  }

  /** The step that was taken back, again. */
  redo(): void {
    this.#step(this.#future, this.#past);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') && this.value !== this.#written) {
      this.#written = this.value;
      this.#form = parseForm(this.value);
      this.#past = [];
      this.#future = [];
      this.#last = '';
      this.#choose(-1);
    }
    this.setFormValue(this.value || null, this.value);
    this.setState(this._dragging ? 'active' : 'idle');
  }

  #show(form: Form): void {
    this.#form = form;
    this.#written = JSON.stringify(form);
    this.value = this.#written;
    this.setFormValue(this.value, this.value);
    emitChange(this);
  }

  /** Change the form; steps with the same `what` become one. */
  #apply(form: Form, what = ''): void {
    if (!what || what !== this.#last) this.#past.push(this.#form);
    this.#last = what;
    this.#future = [];
    this.#show({ ...form, fields: dropRules(form.fields) });
  }

  #step(from: Form[], to: Form[]): void {
    const form = from.pop();
    if (!form) return;
    to.push(this.#form);
    this.#last = '';
    this.#show(form);
    this.#choose(form.fields[this._chosen] ? this._chosen : -1);
  }

  #choose(index: number): void {
    this._chosen = index;
    this._keyError = '';
    this._options = this.#form.fields[index]?.options?.join('\n') ?? '';
  }

  #focus(selector: string): void {
    void this.updateComplete.then(async () => {
      const target = this.renderRoot.querySelector<HTMLElement>(selector);
      await (target as Partial<BonbonElement> | null)?.updateComplete;
      target?.focus();
    });
  }

  #nameOf(field: Field): string {
    return field.label.trim() || this.t(field.type);
  }

  #add(type: FieldType, at?: number): void {
    const { fields } = this.#form;
    const index = at ?? (this._chosen >= 0 ? this._chosen + 1 : fields.length);
    const field: Field = { name: freeName(fields, type), type, label: this.t(type) };
    if (hasOptions(type))
      field.options = [1, 2].map((n) => this.t('option').replace('{n}', String(n)));
    this.#apply({ ...this.#form, fields: fields.toSpliced(index, 0, field) });
    this.#choose(index);
    this._said = this.t('added').replace('{name}', () => this.t(type));
    // The first thing to do is to say what is asked.
    this.#focus('[data-set="label"]');
  }

  #remove(index: number): void {
    const { fields } = this.#form;
    const field = fields[index];
    if (!field) return;
    this.#apply({ ...this.#form, fields: fields.toSpliced(index, 1) });
    this.#choose(-1);
    this._said = this.t('removed').replace('{name}', () => this.#nameOf(field));
    const left = this.#form.fields.length;
    this.#focus(
      left > 0 ? `[data-pick="${Math.min(index, left - 1)}"]` : '[part~="palette"] button',
    );
  }

  #duplicate(index: number): void {
    const { fields } = this.#form;
    const field = fields[index]!;
    const copy = { ...structuredClone(field), name: freeName(fields, field.type) };
    this.#apply({ ...this.#form, fields: fields.toSpliced(index + 1, 0, copy) });
    this.#choose(index + 1);
    this.#focus('[data-set="label"]');
  }

  /** Change the chosen field; an empty value takes the setting away. */
  #set(change: Partial<Field>, what = ''): void {
    const index = this._chosen;
    const field = this.#form.fields[index];
    if (!field) return;
    const next = Object.fromEntries(
      Object.entries({ ...field, ...change }).filter(
        ([key, value]) =>
          key === 'label' ||
          (value !== undefined && value !== '' && value !== false && value !== null),
      ),
    ) as unknown as Field;
    this.#apply(
      { ...this.#form, fields: this.#form.fields.with(index, next) },
      what && `${what}:${this.#key(field.name)}`,
    );
  }

  #setForm(change: Partial<Form>, what: string): void {
    this.#apply({ ...this.#form, ...change }, what);
  }

  readonly #onOptions = (event: Event): void => {
    const field = this.#form.fields[this._chosen];
    if (!field) return;
    this._options = (event.target as Valued).value;
    const lines = this._options.split('\n').map((line) => line.trim());
    const options = [...new Set(lines.filter(Boolean))];
    const old = field.options ?? [];
    // A choice that is only written in another way keeps the conditions on it.
    const renamed = options.length === old.length;
    const fields = this.#form.fields.map((one, index) => {
      if (index === this._chosen) return { ...one, options };
      const at = one.showIf?.field === field.name ? old.indexOf(one.showIf.is) : -1;
      return renamed && at >= 0 ? { ...one, showIf: { field: field.name, is: options[at]! } } : one;
    });
    this.#apply({ ...this.#form, fields }, `options:${this.#key(field.name)}`);
  };

  readonly #onKey = (event: Event): void => {
    const field = this.#form.fields[this._chosen];
    if (!field) return;
    const name = (event.target as Valued).value.trim();
    this._keyError = '';
    if (name === field.name) return;
    if (!isName(name)) this._keyError = this.t('keyWrong');
    else if (this.#form.fields.some((one) => one.name === name))
      this._keyError = this.t('keyTaken');
    if (this._keyError) return;
    this.#keys.set(name, this.#key(field.name));
    this.#keys.delete(field.name);
    this.#apply({
      ...this.#form,
      fields: this.#form.fields.map((one, index) =>
        index === this._chosen
          ? { ...one, name }
          : one.showIf?.field === field.name
            ? { ...one, showIf: { ...one.showIf, field: name } }
            : one,
      ),
    });
  };

  #key(name: string): number {
    let key = this.#keys.get(name);
    if (key === undefined) this.#keys.set(name, (key = this.#nextKey++));
    return key;
  }

  readonly #onReorder = (event: CustomEvent<{ from: number; to: number }>): void => {
    // The list is drawn from the data.
    event.preventDefault();
    const { from, to } = event.detail;
    const fields = [...this.#form.fields];
    const [field] = fields.splice(from, 1);
    fields.splice(to, 0, field!);
    this.#apply({ ...this.#form, fields });
    this.#choose(to);
  };

  /** With a mouse or a pen a field can be dragged in; a finger scrolls the page and taps. */
  #onGrab(event: PointerEvent, type: FieldType): void {
    if (event.button !== 0 || event.pointerType === 'touch' || this.disabled) return;
    const button = event.currentTarget as HTMLElement;
    const { clientX: x, clientY: y, pointerId } = event;
    this.#dragged = false;
    this.#drag = new AbortController();
    const { signal } = this.#drag;
    const move = (moved: PointerEvent) => {
      if (moved.pointerId !== pointerId) return;
      if (!this._dragging) {
        if (Math.hypot(moved.clientX - x, moved.clientY - y) < CLICK) return;
        this.#dragged = true;
        this._dragging = type;
        button.setPointerCapture(pointerId);
      }
      this._drop = this.#place(moved.clientX, moved.clientY);
      this.style.setProperty('--_x', `${moved.clientX}px`);
      this.style.setProperty('--_y', `${moved.clientY}px`);
    };
    const drop = () => {
      const at = this._drop;
      this.#stop();
      if (this.#dragged && at >= 0) this.#add(type, at);
    };
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', drop, { signal });
    window.addEventListener('pointercancel', () => this.#stop(), { signal });
    window.addEventListener('keydown', (key) => key.key === 'Escape' && this.#stop(), { signal });
  }

  #stop(): void {
    this.#drag?.abort();
    this.#drag = undefined;
    this._dragging = '';
    this._drop = -1;
    this.style.removeProperty('--_x');
    this.style.removeProperty('--_y');
  }

  /** The place in the form for a pointer, or -1 beside it. */
  #place(x: number, y: number): number {
    const canvas = this.renderRoot.querySelector('[part~="canvas"]')!.getBoundingClientRect();
    if (x < canvas.left || x > canvas.right || y < canvas.top || y > canvas.bottom) return -1;
    const cards = [...this.renderRoot.querySelectorAll('.card')];
    const at = cards.findIndex((card) => {
      const { top, height } = card.getBoundingClientRect();
      return y < top + height / 2;
    });
    return at < 0 ? cards.length : at;
  }

  readonly #onKeys = (event: KeyboardEvent): void => {
    if (this._trying || this.disabled || event.altKey || !(event.ctrlKey || event.metaKey)) return;
    // A text field has steps of its own.
    const [inner] = event.composedPath() as HTMLElement[];
    if (inner?.matches('input:not([type=checkbox], [type=radio]), textarea')) return;
    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) this.undo();
    else if (key === 'y' || key === 'z') this.redo();
    else return;
    event.preventDefault();
  };

  readonly #quiet = (event: Event): void => event.stopPropagation();

  #icon(name: keyof typeof ICONS) {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true">
      ${svg`<path d=${ICONS[name]}></path>`}
    </svg>`;
  }

  #palette() {
    const wanted = this.types.split(/[\s,]+/);
    const some = TYPES.filter((type) => wanted.includes(type));
    return html`<div
      part="palette"
      role="group"
      aria-label=${this.t('fields')}
      data-testid=${ifDefined(this.testIdFor('palette'))}
    >
      <div class="name" aria-hidden="true">${this.t('fields')}</div>
      <div class="types">
        ${(some.length > 0 ? some : TYPES).map(
          (type) =>
            html`<button
              type="button"
              class="type"
              data-type=${type}
              @pointerdown=${(event: PointerEvent) => this.#onGrab(event, type)}
              @click=${() => {
                // The click after a drag is not one.
                if (!this.#dragged) this.#add(type);
                this.#dragged = false;
              }}
            >
              ${this.#icon(type)}<span>${this.t(type)}</span>
            </button>`,
        )}
      </div>
    </div>`;
  }

  #rule(field: Field): string {
    const other = this.#form.fields.find((one) => one.name === field.showIf?.field);
    if (!other) return '';
    const answer = other.type === 'checkbox' ? this.t('checked') : field.showIf!.is;
    return this.t('rule')
      .replace('{name}', () => this.#nameOf(other))
      .replace('{answer}', () => answer);
  }

  #card(field: Field, index: number) {
    const chosen = index === this._chosen;
    const rule = this.#rule(field);
    const name = this.#nameOf(field);
    return html`<div
      class="card"
      role="group"
      aria-label=${name}
      ?data-chosen=${chosen}
      ?data-before=${this._drop === index}
      ?data-after=${this._drop === index + 1 && index === this.#form.fields.length - 1}
    >
      <div class="face">
        <div inert>${fieldOf({ ...field, label: name }, undefined)}</div>
        ${rule ? html`<p class="rule">${rule}</p>` : nothing}
        <button
          type="button"
          class="pick"
          data-pick=${index}
          aria-pressed=${chosen ? 'true' : 'false'}
          aria-label=${this.t('edit')
            .replace('{name}', () => name)
            .replace('{type}', this.t(field.type))}
          @click=${() => this.#choose(chosen ? -1 : index)}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key !== 'Delete' && event.key !== 'Backspace') return;
            event.preventDefault();
            this.#remove(index);
          }}
        ></button>
      </div>
      ${chosen && !this._wide ? this.#settings() : nothing}
    </div>`;
  }

  #canvas() {
    const { fields, title } = this.#form;
    return html`<div
      part="canvas"
      role="group"
      aria-label=${this.t('canvas')}
      ?data-on=${this._drop >= 0}
      data-testid=${ifDefined(this.testIdFor('canvas'))}
    >
      ${title ? html`<h2>${title}</h2>` : nothing}
      ${
        fields.length > 0
          ? html`<bb-sortable
              label=${this.t('canvas')}
              ?disabled=${this.disabled}
              @bb-reorder=${this.#onReorder}
              >${repeat(
                fields,
                (field) => this.#key(field.name),
                (field, index) => this.#card(field, index),
              )}</bb-sortable
            >`
          : html`<p class="empty">${this.t('empty')}</p>`
      }
    </div>`;
  }

  /** The settings of the chosen field, or of the form. */
  #settings() {
    const field = this.#form.fields[this._chosen];
    const text = (key: 'help' | 'placeholder', label: string) =>
      html`<bb-input
        size="sm"
        label=${label}
        .value=${field?.[key] ?? ''}
        @input=${(event: Event) => this.#set({ [key]: (event.target as Valued).value }, key)}
      ></bb-input>`;
    return html`<div
      part="settings"
      role="group"
      aria-label=${this.t(field ? 'settings' : 'formSettings')}
      data-testid=${ifDefined(this.testIdFor('settings'))}
    >
      <div class="name" aria-hidden="true">${this.t(field ? 'settings' : 'formSettings')}</div>
      ${
        field
          ? html`<bb-input
                size="sm"
                data-set="label"
                label=${this.t('question')}
                .value=${field.label}
                @input=${(event: Event) =>
                  this.#set({ label: (event.target as Valued).value }, 'label')}
              ></bb-input>
              ${hasOptions(field.type) ? this.#choices() : nothing} ${text('help', this.t('help'))}
              ${hasPlaceholder(field.type) ? text('placeholder', this.t('placeholder')) : nothing}
              ${field.type === 'number' ? this.#limits(field) : nothing}
              ${
                field.type === 'heading'
                  ? nothing
                  : html`<bb-checkbox
                      .checked=${!!field.required}
                      @change=${(event: Event) =>
                        this.#set({
                          required: (event.target as HTMLElement & { checked: boolean }).checked,
                        })}
                      >${this.t('required')}</bb-checkbox
                    >`
              }
              ${this.#condition(field)}
              ${
                field.type === 'heading'
                  ? nothing
                  : html`<bb-input
                      size="sm"
                      data-set="name"
                      label=${this.t('key')}
                      description=${this.t('keyHelp')}
                      error=${this._keyError}
                      autocomplete="off"
                      .value=${field.name}
                      @change=${this.#onKey}
                    ></bb-input>`
              }
              <div class="row">
                <bb-button
                  size="sm"
                  variant="ghost"
                  data-do="duplicate"
                  @click=${() => this.#duplicate(this._chosen)}
                  >${this.t('duplicate')}</bb-button
                >
                <bb-button
                  size="sm"
                  variant="danger"
                  data-do="remove"
                  @click=${() => this.#remove(this._chosen)}
                  >${this.t('remove')}</bb-button
                >
              </div>`
          : (['title', 'submit'] as const).map(
              (key) =>
                html`<bb-input
                  size="sm"
                  data-set=${key}
                  label=${this.t(key)}
                  .value=${this.#form[key] ?? ''}
                  @input=${(event: Event) =>
                    this.#setForm({ [key]: (event.target as Valued).value || undefined }, key)}
                ></bb-input>`,
            )
      }
    </div>`;
  }

  #choices() {
    return html`<bb-textarea
      size="sm"
      data-set="options"
      label=${this.t('options')}
      .value=${this._options}
      @input=${this.#onOptions}
    ></bb-textarea>`;
  }

  #limits(field: Field) {
    return html`<div class="pair">
      ${(['min', 'max'] as const).map(
        (key) =>
          html`<bb-number-field
            size="sm"
            data-set=${key}
            label=${this.t(key)}
            .value=${field[key] ?? null}
            @change=${(event: Event) =>
              this.#set({
                [key]: (event.target as HTMLElement & { value: number | null }).value ?? undefined,
              })}
          ></bb-number-field>`,
      )}
    </div>`;
  }

  /** Show this field only with a certain answer to another one. */
  #condition(field: Field) {
    const { fields } = this.#form;
    const others = fields.filter(
      (one) =>
        one.name !== field.name &&
        canDecide(one.type) &&
        (one.type === 'checkbox' || !!one.options?.length) &&
        !dependsOn(fields, one.name, field.name),
    );
    if (others.length === 0) return nothing;
    const rule = field.showIf;
    const other = others.find((one) => one.name === rule?.field);
    const set = (name: string, is?: string) => {
      const next = others.find((one) => one.name === name);
      this.#set({
        showIf: next
          ? { field: name, is: next.type === 'checkbox' ? 'yes' : (is ?? next.options![0]!) }
          : undefined,
      } as Partial<Field>);
    };
    return html`<bb-select
        size="sm"
        data-set="showIf"
        label=${this.t('showIf')}
        .value=${other?.name ?? ALWAYS}
        @change=${(event: Event) => set((event.target as Valued).value)}
      >
        <bb-option value=${ALWAYS}>${this.t('always')}</bb-option>
        ${others.map(
          (one) =>
            html`<bb-option value=${one.name}
              >${this.t('when').replace('{name}', () => this.#nameOf(one))}</bb-option
            >`,
        )}
      </bb-select>
      ${
        other && other.type !== 'checkbox'
          ? html`<bb-select
              size="sm"
              data-set="is"
              label=${this.t('is')}
              .value=${rule!.is}
              @change=${(event: Event) => set(other.name, (event.target as Valued).value)}
            >
              ${other.options!.map((one) => html`<bb-option value=${one}>${one}</bb-option>`)}
            </bb-select>`
          : nothing
      }`;
  }

  #tool(part: 'undo' | 'redo', can: boolean, act: () => void) {
    return html`<button
      part=${part}
      type="button"
      class="tool"
      aria-label=${this.t(part)}
      title=${this.t(part)}
      aria-disabled=${can ? 'false' : 'true'}
      data-testid=${ifDefined(this.testIdFor(part))}
      @click=${act}
    >
      ${this.#icon(part)}
    </button>`;
  }

  #try() {
    return html`<div class="try">
      <bb-form-view
        .value=${this.value}
        label=${this.#form.title || this.t('canvas')}
        @bb-submit=${(event: Event) => {
          event.stopPropagation();
          this._worked = true;
        }}
        @input=${() => (this._worked = false)}
      ></bb-form-view>
      <p role="status">${this._worked ? this.t('works') : ''}</p>
    </div>`;
  }

  override render() {
    const trying = this._trying;
    const none = this.#form.fields.length === 0;
    return html`<div
      class="base"
      role="group"
      aria-label=${this.label || this.t('label')}
      @keydown=${this.#onKeys}
      @input=${this.#quiet}
      @change=${this.#quiet}
      @bb-clear=${this.#quiet}
      @bb-reorder=${this.#quiet}
    >
      <div class="bar">
        ${this.#tool('undo', !trying && this.#past.length > 0, () => trying || this.undo())}
        ${this.#tool('redo', !trying && this.#future.length > 0, () => trying || this.redo())}
        <bb-button
          part="preview"
          size="sm"
          variant="ghost"
          ?disabled=${none && !trying}
          data-testid=${ifDefined(this.testIdFor('preview'))}
          @click=${() => {
            this._trying = !trying;
            this._worked = false;
          }}
          >${this.t(trying ? 'back' : 'preview')}</bb-button
        >
      </div>
      ${
        trying
          ? this.#try()
          : html`<div class="body ${this._wide ? 'wide' : ''}" ?inert=${this.disabled}>
              ${this.#palette()}${this.#canvas()}
              ${this._wide || this._chosen < 0 ? this.#settings() : nothing}
            </div>`
      }
      ${
        this._dragging
          ? html`<div class="ghost" aria-hidden="true">
              ${this.#icon(this._dragging)}<span>${this.t(this._dragging)}</span>
            </div>`
          : nothing
      }
      <span class="sr" role="status">${this._said}</span>
    </div>`;
  }
}
