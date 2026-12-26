import { hasDom, isReduced, readMotion } from './env.js';

export interface CelebrateOptions {
  /** Number of pieces, capped at 24. */
  count?: number;
  /** Travel distance in px. */
  spread?: number;
  /** Pastel names (`mint`) or CSS colors, taken in turn; all pastels by default. */
  colors?: readonly string[];
  /** 2 is twice as fast, 0.5 half as fast; between 0.25 and 4. */
  speed?: number;
  /** Size of the pieces; 1 is 6 to 18 px. */
  scale?: number;
}

const COLORS = ['pink', 'mint', 'lilac', 'peach', 'sky', 'butter'];
const SHAPES = [
  { w: 10, h: 10, r: '50%' },
  { w: 18, h: 9, r: '99px' },
  { w: 6, h: 14, r: '3px' },
];

/** Confetti burst from `el` (WAAPI, ≤ 24 nodes, all removed afterwards); soft pop under reduced motion. */
export async function celebrate(el: Element, opts: CelebrateOptions = {}): Promise<void> {
  if (!hasDom()) return;
  const motion = readMotion(el);
  const duration = motion.duration / Math.min(4, Math.max(0.25, opts.speed ?? 1));
  if (isReduced(el)) {
    // One soft pop, not awaited: the helper resolves immediately.
    el.animate([{ opacity: 0.7 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' });
    return;
  }
  const count = Math.min(24, Math.max(0, opts.count ?? 24));
  const spread = opts.spread ?? 90;
  const scale = opts.scale ?? 1;
  const colors = opts.colors?.length ? opts.colors : COLORS;
  const box = el.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const nodes: HTMLElement[] = [];
  const anims: Animation[] = [];
  for (let i = 0; i < count; i++) {
    const shape = SHAPES[i % SHAPES.length]!;
    const w = shape.w * scale;
    const h = shape.h * scale;
    // The step keeps a color from always having the same shape.
    const color = colors[(i + Math.floor(i / SHAPES.length)) % colors.length]!;
    const n = document.createElement('i');
    n.setAttribute('aria-hidden', 'true');
    n.style.cssText =
      `position:fixed;left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;` +
      `border-radius:${shape.r};border:2px solid var(--bb-ink);box-sizing:border-box;` +
      `pointer-events:none;z-index:2147483647`;
    // On its own, so that a color can set nothing but the color.
    n.style.backgroundColor = COLORS.includes(color) ? `var(--bb-${color})` : color;
    document.body.appendChild(n);
    nodes.push(n);
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
    const d = spread * (0.6 + ((i * 7) % 5) / 10);
    const tx = Math.cos(a) * d;
    const ty = Math.sin(a) * d - spread * 0.3;
    const rot = ((i % 2 ? 1 : -1) * (120 + i * 15)) % 360;
    anims.push(
      n.animate(
        [
          // The spring is for the flight only: over the whole time it fades the pieces far too early.
          {
            transform: 'translate(0,0) scale(.4) rotate(0)',
            opacity: 1,
            easing: motion.easing,
          },
          {
            transform: `translate(${tx}px,${ty}px) scale(1) rotate(${rot}deg)`,
            opacity: 1,
            offset: 0.7,
            easing: 'ease-in',
          },
          { transform: `translate(${tx}px,${ty + 24}px) scale(.8) rotate(${rot}deg)`, opacity: 0 },
        ],
        { duration: duration * 2, fill: 'forwards' },
      ),
    );
  }
  let timer = 0;
  const safety = new Promise<void>((r) => {
    timer = window.setTimeout(r, duration * 4);
  });
  try {
    await Promise.race([Promise.all(anims.map((a) => a.finished.catch(() => undefined))), safety]);
  } finally {
    window.clearTimeout(timer);
    for (const n of nodes) n.remove();
  }
}
