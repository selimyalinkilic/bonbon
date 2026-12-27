/** QR codes after ISO/IEC 18004, for text as UTF-8 bytes, in all 40 sizes. */
export type Level = 'L' | 'M' | 'Q' | 'H';

const LEVELS: readonly Level[] = ['L', 'M', 'Q', 'H'];
/** The two bits that stand for a level in the code. */
const LEVEL_BITS: Readonly<Record<Level, number>> = { L: 1, M: 0, Q: 3, H: 2 };

const list = (text: string): number[] => text.split(' ').map(Number);
/** Error correction bytes in each block, for the sizes 1 to 40. */
const CHECKS: Readonly<Record<Level, number[]>> = {
  L: list(
    '7 10 15 20 26 18 20 24 30 18 20 24 26 30 22 24 28 30 28 28 28 28 30 30 26 28 30 30 30 30 30 30 30 30 30 30 30 30 30 30',
  ),
  M: list(
    '10 16 26 18 24 16 18 22 22 26 30 22 22 24 24 28 28 26 26 26 26 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28',
  ),
  Q: list(
    '13 22 18 26 18 24 18 22 20 24 28 26 24 20 30 24 28 28 26 30 28 30 30 30 30 28 30 30 30 30 30 30 30 30 30 30 30 30 30 30',
  ),
  H: list(
    '17 28 22 16 22 28 26 26 24 28 24 28 22 24 24 30 28 28 26 28 30 24 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30',
  ),
};
/** Number of blocks, for the sizes 1 to 40. */
const BLOCKS: Readonly<Record<Level, number[]>> = {
  L: list(
    '1 1 1 1 1 2 2 2 2 4 4 4 4 4 6 6 6 6 7 8 8 9 9 10 12 12 12 13 14 15 16 17 18 19 19 20 21 22 24 25',
  ),
  M: list(
    '1 1 1 2 2 4 4 4 5 5 5 8 9 9 10 10 11 13 14 16 17 17 18 20 21 23 25 26 28 29 31 33 35 37 38 40 43 45 47 49',
  ),
  Q: list(
    '1 1 2 2 4 4 6 6 8 8 8 10 12 16 12 17 16 18 21 20 23 23 25 27 29 34 34 35 38 40 43 45 48 51 53 56 59 62 65 68',
  ),
  H: list(
    '1 1 2 4 4 4 5 6 8 8 11 11 16 16 18 16 19 21 25 25 25 34 30 32 35 37 40 42 45 48 51 54 57 60 63 66 70 74 77 81',
  ),
};

/** Modules that carry data in a size: all without the patterns. */
function room(size: number): number {
  let all = (16 * size + 128) * size + 64;
  if (size >= 2) {
    const marks = Math.floor(size / 7) + 2;
    all -= (25 * marks - 10) * marks - 55;
    if (size >= 7) all -= 36;
  }
  return all;
}

const dataBytes = (size: number, level: Level): number =>
  Math.floor(room(size) / 8) - CHECKS[level][size - 1]! * BLOCKS[level][size - 1]!;

/** Multiply in the field of 256 numbers that Reed and Solomon use. */
function times(a: number, b: number): number {
  let out = 0;
  for (let i = 7; i >= 0; i -= 1) {
    out = (out << 1) ^ ((out >>> 7) * 0x11d);
    out ^= ((b >>> i) & 1) * a;
  }
  return out;
}

function divisor(degree: number): number[] {
  const out = Array<number>(degree).fill(0);
  out[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) out[j] = times(out[j]!, root) ^ (out[j + 1] ?? 0);
    root = times(root, 2);
  }
  return out;
}

function remainder(data: readonly number[], by: readonly number[]): number[] {
  const out = by.map(() => 0);
  for (const byte of data) {
    const factor = byte ^ out.shift()!;
    out.push(0);
    by.forEach((value, i) => (out[i]! ^= times(value, factor)));
  }
  return out;
}

/** Data and checks of all blocks, one byte of each in turn. */
function interleave(data: readonly number[], size: number, level: Level): number[] {
  const count = BLOCKS[level][size - 1]!;
  const checks = CHECKS[level][size - 1]!;
  const all = Math.floor(room(size) / 8);
  const short = count - (all % count);
  const length = Math.floor(all / count) - checks;
  const by = divisor(checks);
  const blocks: number[][] = [];
  for (let i = 0, at = 0; i < count; i += 1) {
    const part = data.slice(at, (at += length + (i < short ? 0 : 1)));
    blocks.push([...part, ...(i < short ? [-1] : []), ...remainder(part, by)]);
  }
  return blocks[0]!.flatMap((_, i) => blocks.map((block) => block[i]!)).filter((byte) => byte >= 0);
}

const MASKS: readonly ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

const bit = (value: number, i: number): boolean => ((value >>> i) & 1) === 1;

class Grid {
  readonly size: number;
  readonly width: number;
  readonly dark: boolean[][];
  readonly #fixed: boolean[][];

  constructor(size: number) {
    this.size = size;
    this.width = size * 4 + 17;
    const empty = () =>
      Array.from({ length: this.width }, () => Array<boolean>(this.width).fill(false));
    this.dark = empty();
    this.#fixed = empty();
    this.#patterns();
  }

  #set(x: number, y: number, dark: boolean): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.width) return;
    this.dark[y]![x] = dark;
    this.#fixed[y]![x] = true;
  }

  #patterns(): void {
    const { width, size } = this;
    for (let i = 0; i < width; i += 1) {
      this.#set(6, i, i % 2 === 0);
      this.#set(i, 6, i % 2 === 0);
    }
    for (const [x, y] of [
      [3, 3],
      [width - 4, 3],
      [3, width - 4],
    ] as const)
      for (let dy = -4; dy <= 4; dy += 1)
        for (let dx = -4; dx <= 4; dx += 1) {
          const away = Math.max(Math.abs(dx), Math.abs(dy));
          this.#set(x + dx, y + dy, away !== 2 && away !== 4);
        }
    const marks = this.#marks();
    const last = marks.length - 1;
    marks.forEach((x, i) =>
      marks.forEach((y, j) => {
        // Three corners have the large patterns.
        if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
        for (let dy = -2; dy <= 2; dy += 1)
          for (let dx = -2; dx <= 2; dx += 1)
            this.#set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }),
    );
    // Holds the places; the right bits come with the mask.
    this.format('L', 0);
    if (size < 7) return;
    let rest = size;
    for (let i = 0; i < 12; i += 1) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25);
    const bits = (size << 12) | rest;
    for (let i = 0; i < 18; i += 1) {
      const a = width - 11 + (i % 3);
      const b = Math.floor(i / 3);
      this.#set(a, b, bit(bits, i));
      this.#set(b, a, bit(bits, i));
    }
  }

  #marks(): number[] {
    const { size, width } = this;
    if (size === 1) return [];
    const count = Math.floor(size / 7) + 2;
    const step = Math.floor((size * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
    const out = [6];
    for (let i = count - 2; i >= 0; i -= 1) out.push(width - 7 - i * step);
    return out;
  }

  format(level: Level, mask: number): void {
    const { width } = this;
    const data = (LEVEL_BITS[level] << 3) | mask;
    let rest = data;
    for (let i = 0; i < 10; i += 1) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
    const bits = ((data << 10) | rest) ^ 0x5412;
    for (let i = 0; i <= 5; i += 1) this.#set(8, i, bit(bits, i));
    this.#set(8, 7, bit(bits, 6));
    this.#set(8, 8, bit(bits, 7));
    this.#set(7, 8, bit(bits, 8));
    for (let i = 9; i < 15; i += 1) this.#set(14 - i, 8, bit(bits, i));
    for (let i = 0; i < 8; i += 1) this.#set(width - 1 - i, 8, bit(bits, i));
    for (let i = 8; i < 15; i += 1) this.#set(8, width - 15 + i, bit(bits, i));
    this.#set(8, width - 8, true);
  }

  /** Two columns at a time from the right, up and down in turn. */
  fill(bytes: readonly number[]): void {
    const { width } = this;
    let i = 0;
    for (let right = width - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < width; step += 1)
        for (const x of [right, right - 1]) {
          const y = ((right + 1) & 2) === 0 ? width - 1 - step : step;
          if (this.#fixed[y]![x] || i >= bytes.length * 8) continue;
          this.dark[y]![x] = bit(bytes[i >>> 3]!, 7 - (i & 7));
          i += 1;
        }
    }
  }

  mask(which: number): void {
    const hides = MASKS[which]!;
    this.dark.forEach((row, y) =>
      row.forEach((_, x) => {
        if (!this.#fixed[y]![x] && hides(x, y)) row[x] = !row[x];
      }),
    );
  }

  /** How hard it would be to read: long runs, blocks, false corners, too dark or too light. */
  penalty(): number {
    const { width, dark } = this;
    let sum = 0;
    let total = 0;
    const lines = [dark, dark.map((_, x) => dark.map((row) => row[x]!))];
    for (const lined of lines)
      for (const line of lined) {
        const text = line.map(Number).join('');
        for (const { length } of text.match(/0{5,}|1{5,}/g) ?? []) sum += length - 2;
        const framed = `0000${text}0000`;
        sum += 40 * (framed.match(/(?=00001011101|10111010000)/g) ?? []).length;
      }
    for (let y = 0; y < width; y += 1)
      for (let x = 0; x < width; x += 1) {
        const one = dark[y]![x]!;
        if (one) total += 1;
        if (
          x + 1 < width &&
          y + 1 < width &&
          one === dark[y]![x + 1] &&
          one === dark[y + 1]![x] &&
          one === dark[y + 1]![x + 1]
        )
          sum += 3;
      }
    const share = total / (width * width);
    return sum + 10 * Math.max(0, Math.ceil(Math.abs(share - 0.5) * 20) - 1);
  }
}

/**
 * The rows of the code, `true` for dark, or `undefined` for a text that is too long. When a better
 * level fits into the same size it is taken.
 */
export function encode(text: string, wanted: Level = 'M'): boolean[][] | undefined {
  const bytes = [...new TextEncoder().encode(text)];
  const lengthBits = (size: number) => (size < 10 ? 8 : 16);
  const fits = (size: number, level: Level) =>
    4 + lengthBits(size) + bytes.length * 8 <= dataBytes(size, level) * 8;
  let size = 1;
  while (size <= 40 && !fits(size, wanted)) size += 1;
  if (size > 40) return undefined;
  let level = wanted;
  for (const better of LEVELS.slice(LEVELS.indexOf(wanted) + 1))
    if (fits(size, better)) level = better;

  const bits: boolean[] = [];
  const push = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i -= 1) bits.push(bit(value, i));
  };
  push(4, 4);
  push(bytes.length, lengthBits(size));
  for (const byte of bytes) push(byte, 8);
  const most = dataBytes(size, level);
  push(0, Math.min(4, most * 8 - bits.length));
  push(0, (8 - (bits.length % 8)) % 8);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8)
    data.push(bits.slice(i, i + 8).reduce((byte, on) => (byte << 1) | Number(on), 0));
  for (let pad = 0xec; data.length < most; pad ^= 0xec ^ 0x11) data.push(pad);

  const grid = new Grid(size);
  grid.fill(interleave(data, size, level));
  let best = 0;
  let least = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    grid.mask(mask);
    grid.format(level, mask);
    const penalty = grid.penalty();
    if (penalty < least) {
      least = penalty;
      best = mask;
    }
    // The same mask again takes it off.
    grid.mask(mask);
  }
  grid.mask(best);
  grid.format(level, best);
  return grid.dark;
}
