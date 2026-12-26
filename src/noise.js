// Small deterministic value-noise helpers.
const h3 = (x, y, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const s = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = s(x - xi), v = s(y - yi), w = s(z - zi);
  return mix(
    mix(mix(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), mix(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v),
    mix(mix(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), mix(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w);
}
export function fbm(x, y, z, oct = 5) {
  let a = 0.5, sum = 0, n = 0;
  for (let i = 0; i < oct; i++) { sum += a * noise3(x, y, z); n += a; a *= 0.5; x = x * 2.03 + 11.3; y = y * 2.03 + 5.1; z = z * 2.03 + 7.7; }
  return sum / n;
}
// Ridged multifractal: sharp crests that carry finer crests, with smooth ground left between them. About 0 to 1.
export function ridged(x, y, z, oct = 6) {
  let a = .52, w = 1, sum = 0; for (let i = 0; i < oct; i++) { let n = 1 - Math.abs(noise3(x, y, z) * 2 - 1); n *= n * w; w = Math.min(1, n * 2.1); sum += n * a; a *= .52; x = x * 2.07 + 11.3; y = y * 2.07 + 5.1; z += 7.7; }
  return sum;
}
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
