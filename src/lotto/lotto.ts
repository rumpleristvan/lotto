/**
 * Lottery number generator – the same logic as the original Python, Swift and Go programs
 * (tools/), with a cryptographically secure random source.
 *
 * For every ticket the draw is repeated `repetitions` times and the last draw is kept,
 * exactly like the originals' "ismétlés" loop.
 */

export interface Game {
  id: string;
  name: string;
  /** main numbers: how many, from `min` to `max` (inclusive) */
  count: number; min: number; max: number;
  /** extra numbers drawn from a separate pool (0 = none) */
  bonusCount: number; bonusMin: number; bonusMax: number;
  bonusName: string;
}

/** The games of the original programs (ids match the Python/Swift `tipus` strings). */
export const GAMES: Game[] = [
  { id: 'ötös', name: 'Ötöslottó', count: 5, min: 1, max: 90, bonusCount: 0, bonusMin: 0, bonusMax: 0, bonusName: '' },
  { id: 'hatos', name: 'Hatoslottó', count: 6, min: 1, max: 45, bonusCount: 0, bonusMin: 0, bonusMax: 0, bonusName: '' },
  { id: 'skandi', name: 'Skandináv lottó', count: 7, min: 1, max: 35, bonusCount: 0, bonusMin: 0, bonusMax: 0, bonusName: '' },
  { id: 'eurojackpot', name: 'Eurojackpot', count: 5, min: 1, max: 50, bonusCount: 2, bonusMin: 1, bonusMax: 12, bonusName: 'Euroszámok' },
  { id: 'euromillions', name: 'EuroMillions', count: 5, min: 1, max: 50, bonusCount: 2, bonusMin: 1, bonusMax: 12, bonusName: 'Lucky Stars' },
  { id: 'lotto', name: 'UK Lotto', count: 6, min: 1, max: 59, bonusCount: 0, bonusMin: 0, bonusMax: 0, bonusName: '' },
  { id: 'life', name: 'Set For Life', count: 5, min: 1, max: 47, bonusCount: 1, bonusMin: 1, bonusMax: 10, bonusName: 'Life Ball' },
];

export const gameById = (id: string) => GAMES.find(g => g.id === id);

/** A source of random integers in [0, n). */
export type RandomInt = (n: number) => number;

/**
 * Cryptographically secure, unbiased random integers using crypto.getRandomValues
 * with rejection sampling (no modulo bias). Values are fetched in batches for speed.
 */
export function cryptoRandomInt(): RandomInt {
  const buf = new Uint32Array(1024);
  let i = buf.length;
  const next = () => {
    if (i >= buf.length) { crypto.getRandomValues(buf); i = 0; }
    return buf[i++];
  };
  return (n: number) => {
    if (!(n >= 1 && n <= 2 ** 32)) throw new RangeError('n must be between 1 and 2^32');
    const limit = 2 ** 32 - (2 ** 32 % n); // largest multiple of n that fits
    let x: number;
    do x = next(); while (x >= limit);
    return x % n;
  };
}

/**
 * `count` different integers between `min` and `max` (inclusive), sorted.
 * Same method as the originals: draw, and draw again if the number was already chosen.
 */
export function drawUnique(count: number, min: number, max: number, rnd: RandomInt): number[] {
  if (count > max - min + 1) throw new RangeError('Not enough numbers in the range.');
  const out: number[] = [];
  while (out.length < count) {
    const v = min + rnd(max - min + 1);
    if (!out.includes(v)) out.push(v);
  }
  return out.sort((a, b) => a - b);
}

export interface Ticket { numbers: number[]; bonus: number[] }

export const MAX_TICKETS = 100;
export const MAX_REPETITIONS = 10_000;

export function validate(tickets: number, repetitions: number): string | null {
  if (!Number.isInteger(tickets) || tickets < 1 || tickets > MAX_TICKETS) return `A szelvények száma 1 és ${MAX_TICKETS} között legyen.`;
  if (!Number.isInteger(repetitions) || repetitions < 1 || repetitions > MAX_REPETITIONS) return `Az ismétlések száma 1 és ${MAX_REPETITIONS.toLocaleString('hu-HU')} között legyen.`;
  return null;
}

/** Generate `tickets` tickets; each is the last of `repetitions` draws. */
export function generate(game: Game, tickets: number, repetitions: number, rnd: RandomInt = cryptoRandomInt()): Ticket[] {
  const err = validate(tickets, repetitions);
  if (err) throw new RangeError(err);
  const out: Ticket[] = [];
  for (let t = 0; t < tickets; t++) {
    let last: Ticket = { numbers: [], bonus: [] };
    for (let r = 0; r < repetitions; r++) {
      last = {
        numbers: drawUnique(game.count, game.min, game.max, rnd),
        bonus: game.bonusCount ? drawUnique(game.bonusCount, game.bonusMin, game.bonusMax, rnd) : [],
      };
    }
    out.push(last);
  }
  return out;
}

/** Plain-text listing like the original programs' output. */
export function toText(game: Game, tickets: Ticket[], repetitions: number): string {
  const lines = [`${game.name} · ${tickets.length} szelvény · ${repetitions} ismétlés`];
  tickets.forEach((t, i) => {
    lines.push(`${i + 1}.: ${t.numbers.join(', ')}${t.bonus.length ? `  |  ${game.bonusName}: ${t.bonus.join(', ')}` : ''}`);
  });
  return lines.join('\n');
}
