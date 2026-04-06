/** Deterministic pseudo-random to avoid SSR/client hydration mismatch */
export function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/** Round to `d` decimal places */
export const r = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
