import { describe as suite, it, expect } from 'vitest';
import { GAMES, gameById, cryptoRandomInt, drawUnique, generate, validate, toText, type RandomInt } from '../../src/lotto/lotto';

/** Deterministic random source for tests (mulberry32). */
function seeded(seed: number): RandomInt {
  let a = seed >>> 0;
  return (n: number) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const x = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return Math.floor(x * n);
  };
}

suite('games', () => {
  it('match the original programs', () => {
    const rules = Object.fromEntries(GAMES.map(g => [g.id, [g.count, g.min, g.max, g.bonusCount, g.bonusMin, g.bonusMax]]));
    expect(rules).toEqual({
      'ötös': [5, 1, 90, 0, 0, 0],
      hatos: [6, 1, 45, 0, 0, 0],
      skandi: [7, 1, 35, 0, 0, 0],
      eurojackpot: [5, 1, 50, 2, 1, 12],
      euromillions: [5, 1, 50, 2, 1, 12],
      lotto: [6, 1, 59, 0, 0, 0],
      life: [5, 1, 47, 1, 1, 10],
    });
  });
});

suite('cryptoRandomInt', () => {
  it('stays in range and covers every value', () => {
    const r = cryptoRandomInt();
    const seen = new Set<number>();
    for (let i = 0; i < 20000; i++) {
      const v = r(12);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(12);
      seen.add(v);
    }
    expect(seen.size).toBe(12);
  });
  it('is roughly uniform (chi-square)', () => {
    const r = cryptoRandomInt(), n = 90, N = 90_000, c = new Array(n).fill(0);
    for (let i = 0; i < N; i++) c[r(n)]++;
    const e = N / n, chi = c.reduce((s, x) => s + (x - e) ** 2 / e, 0);
    expect(chi).toBeLessThan(150); // 89 degrees of freedom; p ≈ 0.0001 at 150
  });
});

suite('drawUnique', () => {
  it('gives sorted, distinct numbers in range', () => {
    const r = seeded(1);
    for (const g of GAMES) for (let i = 0; i < 500; i++) {
      const v = drawUnique(g.count, g.min, g.max, r);
      expect(v).toHaveLength(g.count);
      expect(new Set(v).size).toBe(g.count);
      expect(v).toEqual([...v].sort((a, b) => a - b));
      expect(Math.min(...v)).toBeGreaterThanOrEqual(g.min);
      expect(Math.max(...v)).toBeLessThanOrEqual(g.max);
    }
  });
  it('can take the whole range', () => {
    expect(drawUnique(10, 1, 10, seeded(2))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(() => drawUnique(11, 1, 10, seeded(2))).toThrow();
  });
});

suite('generate', () => {
  it('makes the requested tickets, with extra numbers only where the game has them', () => {
    const ej = generate(gameById('eurojackpot')!, 13, 5, seeded(3));
    expect(ej).toHaveLength(13);
    for (const t of ej) { expect(t.numbers).toHaveLength(5); expect(t.bonus).toHaveLength(2); }
    const five = generate(gameById('ötös')!, 3, 1, seeded(3));
    for (const t of five) expect(t.bonus).toEqual([]);
  });
  it('repeats the draw and keeps the last one', () => {
    let calls = 0;
    const base = seeded(4);
    const counting: RandomInt = n => { calls++; return base(n); };
    const g = gameById('hatos')!;
    generate(g, 2, 50, counting);
    expect(calls).toBeGreaterThanOrEqual(2 * 50 * g.count); // at least one random number per drawn number
    // same seed, same sequence: the kept ticket equals the 50th draw done by hand
    const r = seeded(5);
    let last: number[] = [];
    for (let i = 0; i < 50; i++) last = drawUnique(6, 1, 45, r);
    expect(generate(g, 1, 50, seeded(5))[0].numbers).toEqual(last);
  });
  it('validates input', () => {
    expect(validate(0, 10)).toMatch(/szelvények/);
    expect(validate(13, 0)).toMatch(/ismétlések/);
    expect(validate(13, 210)).toBeNull();
    expect(() => generate(GAMES[0], 0, 1)).toThrow();
  });
  it('lists tickets as text', () => {
    const g = gameById('life')!;
    const txt = toText(g, [{ numbers: [1, 2, 3, 4, 5], bonus: [7] }], 210);
    expect(txt).toBe('Set For Life · 1 szelvény · 210 ismétlés\n1.: 1, 2, 3, 4, 5  |  Life Ball: 7');
  });
});
