/** Makes a picture larger in its place and moves it, by keys, wheel, mouse and fingers. */
const MAX = 4;

export class Zoom {
  scale = 1;
  #x = 0;
  #y = 0;

  readonly #picture: () => HTMLElement | null;
  readonly #changed: () => void;

  constructor(picture: () => HTMLElement | null, changed: () => void) {
    this.#picture = picture;
    this.#changed = changed;
  }

  /** To `scale`, while the point under the pointer stays where it is. */
  to(scale: number, at?: { x: number; y: number }): void {
    const picture = this.#picture();
    if (!picture) return;
    const next = Math.min(MAX, Math.max(1, scale));
    if (at) {
      const box = picture.getBoundingClientRect();
      const by = 1 - next / this.scale;
      this.#x += (at.x - box.x - box.width / 2) * by;
      this.#y += (at.y - box.y - box.height / 2) * by;
    }
    this.scale = next < 1.02 ? 1 : next;
    this.move(0, 0);
    this.#changed();
  }

  /** The edges of the picture do not come further in than those of the room it has. */
  move(x: number, y: number): void {
    const picture = this.#picture();
    const room = picture?.parentElement;
    if (!picture || !room) return;
    const limit = (own: number, around: number) => Math.max(0, (own * this.scale - around) / 2);
    const [right, down] = [
      limit(picture.offsetWidth, room.clientWidth),
      limit(picture.offsetHeight, room.clientHeight),
    ];
    this.#x = Math.min(right, Math.max(-right, this.#x + x));
    this.#y = Math.min(down, Math.max(-down, this.#y + y));
    const still = this.scale === 1;
    picture.style.scale = still ? '' : String(this.scale);
    picture.style.translate = still ? '' : `${this.#x}px ${this.#y}px`;
  }

  reset(): void {
    this.scale = 1;
    this.#x = this.#y = 0;
    this.move(0, 0);
  }
}
