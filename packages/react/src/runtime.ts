/**
 * Hand-written runtime shared by every generated React wrapper.
 *
 * A wrapper renders the custom element, mirrors scalar props as attributes (so server output is
 * complete), assigns every declared prop as a property after commit, and attaches typed event
 * handlers (`onChange`, `onOpen`, ...) with addEventListener.
 */
import {
  createElement,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';

export interface PropMeta {
  name: string;
  attr: string | undefined;
  kind: 'boolean' | 'string' | 'number' | 'other';
}
export interface EventMeta {
  /** React prop name, for example `onChange`. */
  prop: string;
  /** DOM event name, for example `change`. */
  event: string;
}

export type WrapperProps<E extends HTMLElement, P, Ev> = Omit<
  HTMLAttributes<E>,
  keyof P | keyof Ev | 'children' | 'ref'
> &
  P &
  Ev & {
    ref?: Ref<E>;
    children?: ReactNode;
    [dataAttribute: `data-${string}`]: string | number | boolean | undefined;
  };

type AnyProps = Record<string, unknown>;

function assignRef<E>(ref: Ref<E> | undefined, value: E | null): void {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: E | null }).current = value;
}

/** Scalar values become attributes; booleans are present or absent. */
export function attributeValue(kind: PropMeta['kind'], value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (kind === 'boolean') return value === true ? '' : undefined;
  if (kind === 'string' || kind === 'number') return String(value);
  return undefined;
}

/**
 * Passthrough props for the host element. On the server, function values (`onClick`) are left out:
 * `@lit-labs/ssr-react` writes every prop of a custom element as an attribute, so a handler would
 * become `onclick="function(){...}"`, which puts client source in the HTML and is an inline handler
 * a strict CSP blocks. React attaches these as listeners on the client, so nothing is lost.
 */
export function hostProps(
  props: AnyProps,
  server: boolean = typeof document === 'undefined',
): AnyProps {
  if (!server) return props;
  return Object.fromEntries(
    Object.entries(props).filter(([, value]) => typeof value !== 'function'),
  );
}

export function createWrapper<E extends HTMLElement, P extends object>(
  tag: string,
  displayName: string,
  props: readonly PropMeta[],
  events: readonly EventMeta[],
): (p: P) => ReactElement {
  const propNames = new Set(props.map((p) => p.name));
  const eventProps = new Set(events.map((e) => e.prop));

  function Wrapper(all: P): ReactElement {
    const { ref, className, children, ...rest } = all as AnyProps & {
      ref?: Ref<E>;
      className?: string;
      children?: ReactNode;
    };
    const hostRef = useRef<E | null>(null);
    const handlers = useRef<AnyProps>({});
    const declared: AnyProps = {};
    const passthrough: AnyProps = {};
    for (const [k, v] of Object.entries(rest)) {
      if (eventProps.has(k)) handlers.current[k] = v;
      else if (propNames.has(k)) declared[k] = v;
      else passthrough[k] = v;
    }
    for (const e of events) if (!(e.prop in rest)) handlers.current[e.prop] = undefined;

    const attrs: AnyProps = {};
    for (const p of props) {
      if (!p.attr) continue;
      const v = attributeValue(p.kind, declared[p.name]);
      if (v !== undefined) attrs[p.attr] = v;
    }

    // Assign properties after every commit; skipped values leave the element default untouched.
    useLayoutEffect(() => {
      const el = hostRef.current as unknown as AnyProps | null;
      if (!el) return;
      for (const p of props) {
        const v = declared[p.name];
        if (v !== undefined && el[p.name] !== v) el[p.name] = v;
      }
    });

    // Subscribe once; always call the latest handler.
    useLayoutEffect(() => {
      const el = hostRef.current;
      if (!el) return;
      const offs = events.map((e) => {
        const listener = (ev: Event): void => {
          const fn = handlers.current[e.prop];
          if (typeof fn === 'function') fn(ev);
        };
        el.addEventListener(e.event, listener);
        return () => el.removeEventListener(e.event, listener);
      });
      return () => {
        for (const off of offs) off();
      };
    }, []);

    return createElement(
      tag,
      {
        ...hostProps(passthrough),
        ...attrs,
        ...(className !== undefined ? { class: className } : {}),
        ref: (node: E | null) => {
          hostRef.current = node;
          assignRef(ref, node);
        },
      },
      children,
    );
  }
  Wrapper.displayName = displayName;
  return Wrapper;
}
