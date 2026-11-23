import { hasDom, isReduced, readMotion } from './env.js';

export interface CelebrateOptions {
  /** Number of pieces, capped at 24. */
  count?: number;
  /** Travel distance in px. */
  spread?: number;
}

const COLORS = ['pink', 'mint', 'lilac', 'peach', 'sky', 'butter'];
const SHAPES = [
  { w: 10, h: 10, r: '50%' },
  { w: 18, h: 9, r: '9px' },
  { w: 6, h: 14, r: '3px' },
];

/** Confetti burst from `el` (WAAPI, ≤ 24 nodes, all removed afterwards); soft pop under reduced motion. */
export async function celebrate(el: Element, opts: CelebrateOptions = {}): Promise<void> {
  if (!hasDom()) return;
  const { duration, easing } = readMotion(el);
  if (isReduced(el)) {
    // One soft pop, not awaited: the helper resolves immediately.
    el.animate([{ opacity: 0.7 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' });
    return;
  }
  const count = Math.min(24, Math.max(0, opts.count ?? 24));
  const spread = opts.spread ?? 90;
  const box = el.getBoundingClientRect();
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const nodes: HTMLElement[] = [];
  const anims: Animation[] = [];
  for (let i = 0; i < count; i++) {
    const s = SHAPES[i % SHAPES.length]!;
    const n = document.createElement('i');
    n.setAttribute('aria-hidden', 'true');
    n.style.cssText =
      `position:fixed;left:${cx - s.w / 2}px;top:${cy - s.h / 2}px;width:${s.w}px;height:${s.h}px;` +
      `border-radius:${s.r};border:2px solid var(--bb-ink);box-sizing:border-box;` +
      `background:var(--bb-${COLORS[i % COLORS.length]});pointer-events:none;z-index:2147483647`;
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
          { transform: 'translate(0,0) scale(.4) rotate(0)', opacity: 1 },
          {
            transform: `translate(${tx}px,${ty}px) scale(1) rotate(${rot}deg)`,
            opacity: 1,
            offset: 0.7,
          },
          { transform: `translate(${tx}px,${ty + 24}px) scale(.8) rotate(${rot}deg)`, opacity: 0 },
        ],
        { duration: duration * 2, easing, fill: 'forwards' },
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
