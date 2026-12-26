// Effects made from recordings. Each take is a mix of [file, loudness, speed, seconds kept]. Loudness of the finished mix follows the old built-in sound, so the balance of the game stays.
const each = (L, f) => L.map(f), F = n => String(n).padStart(3, '0'), cr = n => 'explosionCrunch_' + F(n), im = n => 'impactMetal_' + F(n), tf = n => 'thrusterFire_' + F(n), lo = n => 'lowFrequency_explosion_' + F(n);
export const RECIPE = {
  gun: each(['shot_01', 'shot_02', 'shot_03', 'shot_02'], (s, i) => [[s, 1, 1 + i * .05, .2], ['bang_07', .3, 1.25 + i * .06, .13]]),
  egun: each(['shot_03', 'shot_01', 'shot_02'], (s, i) => [[s, .8, .74 + i * .05, .24], ['bang_06', .4, 1 + i * .08, .16]]),
  pulse: each([1, 2, 3], n => [['laserSmall_' + F(n), 1, 1, .3], ['shot_03', .35, 1.1, .1]]),
  rail: each([0, 1, 2], n => [['laserLarge_' + F(n), .8, .8, .8], ['cannon_02', .8, .9, 1.2]]),
  cannon: [[['cannon_fire', 1, 1.2, 1.2], ['cannon_04', .5, .8, .6]], [['cannon_fire', .8, 1.3, 1.1], ['cannon_01', .7, .75, .9]]],
  siege: [[['cannon_fire', 1, .8, 3.2], [lo(0), .6, .9, 2]], [['cannon_fire', 1, .72, 3.4], ['cannon_01', .6, .6, 1.4]]],
  missile: each([1, 3, 2], (n, i) => [[tf(n), 1, 1.25 + i * .08, 1.25], ['bang_09', .6, .8, .4]]),
  boom: each([0, 1, 2, 3], n => [[cr(n), 1, .95, 1.5], [['bang_01', 'bang_03', 'bang_06', 'bang_09'][n], .7, .8, .8], [lo(1), .5, 1, 1]]),
  bigboom: [[[cr(4), 1, .85, 2.4], ['cannon_hit', .7, .9, 3], ['bang_03', .6, .6, 1]], [[cr(3), 1, .75, 2.2], ['cannon_hit', .8, .8, 3.2], [lo(0), .6, .8, 2]]],
  quake: [[['ship_destroyed', 1, .85, 6.5], [lo(0), .7, .6, 3]]],
  hit: each([0, 2, 3, 4], n => [[im(n), 1, 1.35, .16], ['shot_03', .3, 1.4, .06]]),
  hurt: each([0, 1, 3], n => [[im(n), 1, .8, .5], [cr(0), .6, 1.2, .5]]),
  crash: [[['cannon_hit', 1, 1, 2.6], [im(1), .8, .7, .8], [cr(2), .6, .8, 1.4]]],
  thump: [[[lo(0), 1, .65, 3], [cr(4), .7, .6, 3]]],
  break: each([0, 1], n => [['forceField_' + F(n), .7, .8, 1.1], [cr(2), .7, 1, 1.2], [im(3), .5, 1, .6]]),
  shield: each([0, 1, 2], n => [['forceField_' + F(n), 1, 1.1, .9]]),
  clamp: each([1, 3], n => [[im(n), 1, .7, .7]]), release: [[[im(0), 1, .6, .9], [im(3), .8, .8, .8], [cr(0), .4, .8, .8]]],
  ignite: [[[tf(3), 1, .9, 2.2], [cr(3), .7, .8, 1.6], ['bang_03', .5, .7, .8]]], catapult: [[['cannon_01', .8, .7, 1.4], [tf(1), 1, 1.15, 1.9], [im(1), .7, .8, .7]]],
};
export const NEED = [...new Set(Object.values(RECIPE).flat(2).map(q => q[0]))];
const loud = (x, sr) => { const n = Math.round(sr * .05); let m = 0; for (let i = 0; i < Math.min(x.length, sr * 2) - n; i += n >> 1) { let e = 0; for (let j = 0; j < n; j++) e += x[i + j] ** 2; m = Math.max(m, e / n); } return Math.sqrt(m); };
export function mix(ctx, files, take, ref) {
  const sr = ctx.sampleRate, len = Math.ceil(sr * Math.max(...take.map(q => q[3]))), o = new Float32Array(len);
  for (const [f, v, rate, sec] of take) { const b = files[f], d = b.getChannelData(0), step = rate * b.sampleRate / sr; let s = 0, pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); while (s < d.length && Math.abs(d[s]) < pk * .06) s++; s = Math.max(0, s - 60); const n = Math.min(len, Math.floor(sec * sr), Math.floor((d.length - s - 2) / step)), fade = n * .45; for (let i = 0; i < n; i++) { const p = s + i * step, k = p | 0, a = d[k] + (d[k + 1] - d[k]) * (p - k), q = (n - i) / fade; o[i] += a * v * (q < 1 ? q * q : 1) * Math.min(1, i / 60); } }
  const g = Math.min(ref ? loud(ref.x, ref.sr) / (loud(o, sr) || 1) : 1, 6); for (let i = 0; i < len; i++) o[i] = Math.tanh(o[i] * g * .95); const B = ctx.createBuffer(1, len, sr); B.copyToChannel(o, 0); return B;
}
