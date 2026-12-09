/**
 * Hand-written runtime shared by every generated Vue wrapper: builds the host element vnode,
 * maps props to properties, re-emits DOM events (typed through `emits`), implements v-model
 * (`modelValue` <-> the element's model property) and renders slots, wrapping named slots in
 * `<span slot display:contents>` so the custom element can project them.
 */
import { h, type VNode } from 'vue';

export interface ElementMeta {
  tag: string;
  props: {
    name: string;
    attr: string | undefined;
    kind: 'boolean' | 'string' | 'number' | 'other';
  }[];
  events: string[];
  slots: { name: string; ident: string }[];
  model: { prop: string; event: string } | undefined;
}

type Emit = (event: string, ...args: unknown[]) => void;
type SlotFn = (() => unknown) | undefined;

export function renderElement(
  meta: ElementMeta,
  props: Record<string, unknown>,
  emit: Emit,
  slots: Record<string, SlotFn>,
): VNode {
  const dom: Record<string, unknown> = {};
  for (const p of meta.props) {
    let v = props[p.name];
    if (meta.model && meta.model.prop === p.name && props['modelValue'] !== undefined) {
      v = props['modelValue'];
    }
    if (v === undefined) continue;
    // Booleans are present or absent so server output never carries a literal "false".
    dom[p.name] = p.kind === 'boolean' ? (v === true ? '' : undefined) : v;
  }

  const listen = new Set(meta.events);
  if (meta.model) listen.add(meta.model.event);
  for (const name of listen) {
    const handlerKey = `on${name.charAt(0).toUpperCase()}${name.slice(1).replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase())}`;
    dom[handlerKey] = (event: Event): void => {
      if (meta.model && meta.model.event === name) {
        const value = (event.currentTarget as unknown as Record<string, unknown>)[meta.model.prop];
        emit('update:modelValue', value);
        emit(`update:${meta.model.prop}`, value);
      }
      if (meta.events.includes(name)) emit(name, event);
    };
  }

  const children: unknown[] = [];
  for (const s of meta.slots) {
    const render = slots[s.name === '' ? 'default' : s.ident];
    if (!render) continue;
    const content = render();
    if (s.name === '') children.push(content);
    else children.push(h('span', { slot: s.name, style: 'display:contents' }, content as VNode[]));
  }
  return h(meta.tag, dom, children as VNode[]);
}
