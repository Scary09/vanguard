// Sound effects. Every sound is built in layers (attack, body, sub, debris) and rendered once into a buffer.
// To use a recording instead, drop a file in /sounds named after the effect, for example sounds/boom.mp3 or sounds/gun.wav.
import { save } from './save.js';
import { MAKE, SR } from './synth.js';
import { RECIPE, NEED, mix } from './recipes.js';
const phone = new URLSearchParams(location.search).has('touch') || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches), MOST = phone ? 20 : 40; // how many effects may sound at once
const REC = Object.fromEntries(Object.entries(import.meta.glob('../sounds/rec/*.ogg', { query: '?url', import: 'default', eager: true })).map(([p, u]) => [p.match(/([^/]+)\.ogg$/)[1], u]));
let jet = null;
const FILES = import.meta.glob('../sounds/*.{mp3,ogg,wav}', { query: '?url', import: 'default', eager: true });
let duckG = null, duckTo = 1; export const ducked = () => duckTo;
// for spoken lines: the shared context, and a way to turn everything else down while somebody talks
export const audioOut = () => ctx && ctx.state === 'running' ? { ctx, duck: v => { duckTo = v; duckG.gain.setTargetAtTime(v, ctx.currentTime, v < 1 ? .06 : .35); } } : null;
let ctx, master, wet, soft, eng = null;

const DATA = {}, BUF = {}, build = k => Array.from({ length: MAKE[k][0] }, (_, i) => MAKE[k][1](i));
const WIDE = new Set(['spool', 'jumpin', 'tunnel', 'arrive', 'flyby', 'release', 'ignite', 'entry', 'catapult', 'wires', 'spooldown', 'servo', 'hum', 'thump']); // two takes become left and right
// All sounds are built in a background thread, small ones first. If that is not possible, each is built when first needed.
let worker = null; try { worker = new Worker(new URL('./synth-worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { DATA[e.data[0]] ||= e.data[1]; }; worker.onerror = () => { worker = null; }; const all = Object.keys(MAKE); worker.postMessage([...all.filter(k => !WIDE.has(k)), ...WIDE]); } catch { worker = null; }
const buffers = k => { if (BUF[k]) return BUF[k]; if (!DATA[k] && worker && WIDE.has(k)) return null; return BUF[k] = (d => (WIDE.has(k) ? [d] : d.map(x => [x])).map(ch => { const b = ctx.createBuffer(ch.length, ch[0].length, SR); ch.forEach((x, i) => b.copyToChannel(x, i)); return b; }))(DATA[k] ||= build(k)); };
export const rendered = k => DATA[k] ||= build(k);

// The mixing desk every effect goes through. Loud moments are held down in two steps and the last one bends the peaks, so nothing is ever cut off flat, which is what sizzles.
export function desk(c, lite) {
  const master = c.createGain(), duckG = c.createGain(), soft = c.createBiquadFilter(), cp = c.createDynamicsCompressor(), trim = c.createGain(), lim = c.createDynamicsCompressor(), end = c.createWaveShaper(), wet = c.createGain(), cv = lite ? null : c.createConvolver(), low = c.createBiquadFilter();
  soft.type = 'lowpass'; soft.frequency.value = 20000; cp.threshold.value = -16; cp.ratio.value = 5; cp.attack.value = .004; cp.release.value = .22; trim.gain.value = .75; lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 18; lim.attack.value = .001; lim.release.value = .12;
  const N = 2049, w = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 4, m = Math.abs(x); w[i] = Math.sign(x) * (m < .6 ? m : .6 + .3 * Math.tanh((m - .6) / .3)); } end.curve = w; const fit = c.createGain(); fit.gain.value = .25; // the curve covers peaks up to four times too loud
  master.connect(duckG).connect(soft).connect(cp).connect(trim).connect(lim).connect(fit).connect(end).connect(c.destination);
  // open-air tail: a dark rumble that dies away, not hiss
  low.type = 'lowpass'; low.frequency.value = lite ? 1300 : 2200; wet.gain.value = .5; wet.connect(low);
  if (lite) { for (const [t, g] of [[.083, .42], [.137, .36], [.211, .3]]) { const d = c.createDelay(.5), f = c.createGain(), k = c.createBiquadFilter(); d.delayTime.value = t; f.gain.value = g; k.type = 'lowpass'; k.frequency.value = 900; low.connect(d); d.connect(k).connect(f).connect(d); const o = c.createGain(); o.gain.value = .32; k.connect(o).connect(master); } return { master, duckG, soft, wet }; } // phones: three soft echoes in place of the long one, for a fraction of the work
  const T = 1.7, ir = c.createBuffer(2, c.sampleRate * T, c.sampleRate); for (let ch = 0; ch < ir.numberOfChannels; ch++) { const d = ir.getChannelData(ch); let l = 0, l2 = 0; for (let i = 0; i < d.length; i++) { const t = i / c.sampleRate; l += (Math.random() * 2 - 1 - l) * (.05 + .3 * Math.exp(-t * 9)); l2 += (l - l2) * .35; d[i] = l2 * Math.exp(-t * 3.6) * Math.min(1, t / .02) * Math.min(1, (T - t) / .2); } }
  cv.buffer = ir; low.connect(cv).connect(master); return { master, duckG, soft, wet };
}
export const made = () => worker ? Math.min(1, Object.keys(DATA).length / Object.keys(MAKE).length) : 1;
export const takes = k => buffers(k);
export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; } try { ctx = new (window.AudioContext || window.webkitAudioContext)(phone ? { latencyHint: .09 } : {}); /* a phone gets a deeper buffer, so a busy frame cannot tear the sound */ } catch { return; }
  ({ master, soft, duckG, wet } = desk(ctx, phone));
  // jet engine: roar, low rumble and a thin turbine whine
  const L = ctx.sampleRate * 3, nb = ctx.createBuffer(1, L, ctx.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < L; i++) { b = b * .985 + (Math.random() * 2 - 1) * .13; d[i] = b; } for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[L - 4000 + i] * (1 - i / 4000);
  const src = (o, ...n) => { n.reduce((a, c) => a.connect(c), o); o.start(); return o; }, G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, F = (t, f, q = .7) => { const n = ctx.createBiquadFilter(); n.type = t; n.frequency.value = f; n.Q.value = q; return n; }, N = () => { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; s.loopEnd = (L - 4000) / ctx.sampleRate; return s; }; const g = G(0), roar = F('lowpass', 400), mid = F('bandpass', 700, .8), mg = G(0), wg = G(0); src(N(), roar, G(1.5), g); src(N(), mid, mg, g); const w = ctx.createOscillator(); w.type = 'triangle'; w.frequency.value = 1500; src(w, wg, g); g.connect(master); eng = { g, roar, mid, mg, w, wg };
  for (const [p, u] of Object.entries(FILES)) { const k = p.match(/([^/]+)\.\w+$/)[1].replace(/[-_ ]?\d+$/, ''); fetch(u).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a)).then(a => { const f = (buffers.file ||= {}); (f[k] ||= []).push(a); BUF[k] = f[k]; }).catch(() => {}); } applyVolume();
  // recordings replace the built-in effects as soon as they are decoded
  const files = {}, get = f => files[f] ? Promise.resolve() : fetch(REC[f]).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a)).then(b => { files[f] = b; });
  Promise.allSettled(NEED.map(get)).then(async () => { for (const k in RECIPE) { if (buffers.file?.[k]) continue; try { const d = (DATA[k] ||= build(k)), ref = { x: WIDE.has(k) ? d[0] : d[0], sr: SR }; BUF[k] = RECIPE[k].map(q => mix(ctx, files, q, ref)); } catch { /* keep the built-in one */ } await new Promise(r => setTimeout(r)); } }).catch(() => {});
  Promise.all(['thrusterFire_000', 'spaceEngineLow_002'].map(get)).then(() => { const go = f => { const s = ctx.createBufferSource(), v = G(0), l = F('lowpass', 900); s.buffer = files[f]; s.loop = true; s.connect(l).connect(v).connect(master); s.start(); return { s, v, l }; }; jet = { hi: go('thrusterFire_000'), lo: go('spaceEngineLow_002') }; }).catch(() => {});
}
export const applyVolume = () => { if (master) master.gain.value = save.settings.sound ? .72 : 0; };
export function engine(on, thr = 0) { if (!eng) return; const t = ctx.currentTime, s = (p, v, k = .14) => p.setTargetAtTime(v, t, k); s(eng.g.gain, on ? (jet ? .02 + thr * .04 : .1 + thr * .13) : 0); if (jet) { s(jet.hi.v.gain, on ? .14 + thr * (phone ? .22 : .38) : 0); s(jet.hi.s.playbackRate, .75 + thr * .5, .3); s(jet.hi.l.frequency, 600 + thr * (phone ? 1500 : 3400)); s(jet.lo.v.gain, on ? .07 + thr * .05 : 0); s(jet.lo.s.playbackRate, .8 + thr * .45, .3); s(jet.lo.l.frequency, 500 + thr * 500); } s(eng.roar.frequency, 170 + thr * 620); s(eng.mid.frequency, 380 + thr * 900); s(eng.mg.gain, Math.max(0, thr - .35) * 1.6); s(eng.w.frequency, 900 + thr * 1250); s(eng.wg.gain, .004 + thr * .007); }
// the warp family is recorded hot and fizzy, so its top end is taken off
const TAME = { jumpin: 3400, arrive: 3400, jump: 3400, warp: 4200, tunnel: 4200, spool: 4800, flyby: 5200, spooldown: 4200, popin: 5000 };
const VOL = { gun: .3, egun: .34, pulse: .24, rail: .75, cannon: .8, siege: .95, missile: .6, boom: .85, bigboom: 1, quake: 1.15, hit: .3, hurt: .8, warp: .7, jump: .75, engine: 1, loot: .5, radio: .7, weld: .5, spool: .8, jumpin: .8, tunnel: .7, arrive: .85, popin: .8, flyby: .75, release: .8, ignite: .85, entry: .85, catapult: .95, wires: .85, spooldown: .5, servo: .4, hum: .5, static: .6, thump: 1.15, launch: .8 }, WET = { boom: .3, bigboom: .5, quake: .7, cannon: .25, siege: .4, rail: .35, jump: .5, clamp: .4, sonic: .5, thunder: .4, stamp: .5, win: .5, crash: .3, break: .3, missile: .12, incoming: .3, jumpin: .5, arrive: .7, popin: .5, flyby: .3, release: .45, ignite: .25, catapult: .4, wires: .4, launch: .3 }, GAP = { gun: .035, egun: .05, pulse: .03, hit: .05, loot: .05, boom: .07, bigboom: .12, quake: .2, weld: .1, warn: .08, hover: .09 }, last = {}; let live = 0;
// v is loudness from 0 to 1. Quiet sounds are treated as distant: duller and with more echo. pan runs from -1 to 1.
export function sfx(n, v = 1, pan = 0) {
  if (!ctx || ctx.state !== 'running' || !save.settings.sound || v < .03 || !MAKE[n]) return null; const t = ctx.currentTime; if (n === 'click' && Math.max(last.buy || 0, last.open || 0, last.power || 0) > t - .05) return null; if (t - (last[n] || 0) < (GAP[n] || 0) || live > (['gun', 'egun', 'hit', 'pulse', 'loot', 'missile'].includes(n) ? MOST * .7 : MOST)) return null; const B = buffers(n); if (!B) return null; last[n] = t; const s = ctx.createBufferSource(); s.buffer = B[Math.random() * B.length | 0]; s.playbackRate.value = ['lock', 'warn', 'seeker', 'alarm', 'win', 'click', 'hover', 'tick', 'back', 'launch', 'tunnel', 'spool', 'entry'].includes(n) ? 1 : .93 + Math.random() * .14;
  const g = ctx.createGain(); g.gain.value = v * (VOL[n] ?? .8); let o = s; if (v < .8 || TAME[n]) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(v < .8 ? 350 + v * v * 14000 : 2e4, TAME[n] || 2e4); o = o.connect(f); } o = o.connect(g); if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, pan)); o = o.connect(p); } o.connect(master); if (WET[n]) { const e = ctx.createGain(); e.gain.value = WET[n] * (1.3 - v * .5); o.connect(e).connect(wet); } live++; s.onended = () => { live--; }; s.start(); return g;
}
// the world heard from inside your own head
export const muffle = on => { if (ctx) soft.frequency.setTargetAtTime(on ? 170 : 20000, ctx.currentTime, on ? .12 : .02); };
// Cutscene sounds are remembered, so skipping a scene also ends its noise.
let scene = [];
export function cine(n, v, pan) { const g = sfx(n, v, pan); if (g) { scene.push(g); if (scene.length > 16) scene.shift(); } }
export function hush() { if (ctx) for (const g of scene) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, .05); } scene = []; }
