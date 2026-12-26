// Lays the endless course. It is built from sections, each with its own idea, and never the same one twice in a row.
// One rule holds in all of them: there is always a way through that you can reach in time, and nothing ever moves into it.
import * as THREE from 'three';
import { HALF, LEGS, SHAPES } from './runworld.js';
import { isTouch } from './input.js';
export const NP = 260, SIDE = 230; // the most pickups in view, and how fast a ship slides sideways
const clamp = THREE.MathUtils.clamp, r = (a, b) => a + Math.random() * (b - a), any = L => L[Math.random() * L.length | 0], sgn = () => Math.random() > .5 ? 1 : -1;
export class Track {
  constructor(run) { this.R = run; this.x = 0; this.n = 0; this.left = 0; this.kind = null; this.bag = []; this.wait = 3; this.wave = Math.random() * 6; }
  get hard() { return Math.min(1.25, .12 + this.R.d / 20000); }
  put(s, x, z, o = {}) { const S = SHAPES[s], k = o.k || 1, w = o.w || S.w * k, h = o.h || S.h * k, dep = o.dep || S.d * k; this.R.place({ s, x, x0: x, z, w, h, dep, y0: o.y0 || 0, mv: o.mv || 0, ph: r(0, 6), rise: o.rise || 0, yaw: o.yaw || 0, ghost: !!o.ghost, sx: w / S.w, sy: h / S.h, sz: dep / S.d, low: s === 'low' }); }
  // how far the way through may move over this distance
  reach(gap) { return SIDE * Math.max(.25, gap / this.R.pace - .4) * .62; }
  to(x, half = 34) { this.from = this.x; return this.x = clamp(x, -HALF + half + 4, HALF - half - 4); }
  // fills everything except the way through
  fill(z, lo, hi, L, dense = .8, o = {}) { for (const s of [-1, 1]) { let x = s > 0 ? hi : -lo; while (x < HALF + 50) { const n = any(L), k = r(.72, 1.15), w = SHAPES[n].w * k; if (Math.random() < dense) this.put(n, s * (x + w / 2), z + r(-34, 34) * (o.jit ?? 1), { k, h: SHAPES[n].h * k * r(.7, 1.35), yaw: SHAPES[n].land ? r(0, 6) : 0, rise: o.rise }); x += w + r(3, 34); } } }
  coins(x0, x1, z, len, n = 8, y = () => 10) { const roll = Math.random(), k = roll < .05 ? 'cores' : roll < .3 ? 'alloy' : 'credits'; if (k === 'cores') n = 1; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5; this.R.drop({ x: x0 + (x1 - x0) * u * u * (3 - 2 * u), y: y(u), z: z - len * (u - .5), k }); } }
  next(z) { // one row; returns how far ahead the next one goes
    if (this.left-- <= 0) { this.pick(); } const S = SEC[this.kind], base = Math.max(200, this.R.pace * (1.2 - .32 * this.hard)), gap = S.row.call(this, z, base, this.n++, LEGS[this.R.leg % LEGS.length].shapes) || base; this.wait--; return gap;
  }
  pick() {
    const d = this.R.d, was = this.kind; if (this.kind && this.kind !== 'open' && ++this.since >= (this.hard > .55 ? 3 : 2)) { this.since = 0; this.kind = 'open'; } else { this.since ||= 0; this.bag = this.bag.filter(k => d >= SEC[k].from); if (!this.bag.length) this.bag = Object.keys(SEC).filter(k => k !== 'open' && d >= SEC[k].from).sort(() => Math.random() - .5); if (this.bag.at(-1) === was && this.bag.length > 1) this.bag.unshift(this.bag.pop()); this.kind = this.bag.pop(); }
    const S = SEC[this.kind]; this.left = Math.round(r(...S.rows)) - 1; this.n = 0; this.was = null; this.dir = sgn(); this.phase = r(0, 6);
  }
  // a line of pickups every few rows, not on every one
  maybe(z, gap, every = 3) { if (this.wait > 0) return; this.wait = every + (Math.random() * 2 | 0); this.coins(this.from, this.x, z + gap * .5, gap * .7); }
  // Three ways through at once. Each is open, has a low wall to jump, or is shut. From every way you could be in, one next to it stays passable,
  // and the ones that ask more of you pay more.
  ways(shut, low, g) {
    const was = this.was || [0, 0, 0], K = [0, 1, 2], tight = g / this.R.pace < 1.2 && was.includes(1); /* no time to land and jump again: leave something open beside every way */ let now, ok = false; for (let k = 0; k < 30 && !ok; k++) { now = K.map(() => { const q = Math.random(); return q < shut + .16 * this.hard ? 2 : q < shut + .16 * this.hard + low ? 1 : 0; }); if (now.every(v => v === 0) || now.every(v => v === 2)) continue; if (K.every(i => was[i] === 2 || K.some(j => Math.abs(i - j) < 2 && now[j] < (tight ? 1 : 2)))) ok = true; } if (!ok) now = [1, 0, 1]; this.was = now;
    const o = K.filter(i => now[i] < 2); this.lane = now[this.lane] === 0 ? this.lane : any(o.filter(i => now[i] === 0).length ? o.filter(i => now[i] === 0) : o); this.from = this.x; this.x = LANE[this.lane]; return now;
  }
  pay(now, z, gap) { // the row's reward sits where the risk is
    if (this.wait > 0) return; this.wait = 1 + (Math.random() * 2 | 0); const i = now.indexOf(1), j = i >= 0 && Math.random() < .7 ? i : any([0, 1, 2].filter(q => now[q] < 2)), x = LANE[j]; if (now[j] === 1) this.coins(x, x, z, this.R.pace * .9, 7, u => 10 + 20 * Math.sin(u * Math.PI)); else this.coins(x, x, z, gap * .55, 6);
  }
  low(i, z) { this.put('low', LANE[i], z, { w: i === 1 ? 104 : 112 }); if (!this.R.seen.hop) this.R.hint('hop', isTouch ? 'Low wall ahead. Tap Jump.' : 'Low wall ahead. Space to jump.', z); }
}
const LANE = [-108, 0, 108];
const SEC = {
  // three streets: some built shut, some with a wall to jump
  city: { from: 0, rows: [8, 11], row(z, g, n, L) { const now = this.ways(.3, .24, g); now.forEach((v, i) => { const x = LANE[i]; if (v === 1) this.low(i, z); if (v === 2) { const s = any(L), k = r(.85, 1.1), two = SHAPES[s].w * k < 52; for (const u of two ? [-26, 26] : [0]) this.put(two ? any(L) : s, x + u + r(-4, 4), z + r(-20, 20), { w: two ? 50 : 88, h: r(80, 165), yaw: SHAPES[s].land ? r(0, 6) : 0, rise: this.R.d > 6000 && Math.random() < .3 ? 1 : 0 }); } }); for (const s of [-1, 1]) { if (Math.random() < .35 + .4 * this.hard) this.put(any(L), s * 54, z - g * r(.42, .58), { w: r(24, 34), h: r(60, 130), dep: r(30, 60) }); this.put(any(L), s * (HALF + 34), z, { k: r(.8, 1.2), h: r(90, 190) }); } this.pay(now, z, g); } },
  // one wall after another, two doors in each, or one door and a part you can jump
  slalom: { from: 700, rows: [7, 9], row(z, g) { g *= 1.12; const now = this.ways(.42, .3, g); now.forEach((v, i) => { const x = LANE[i], w = i === 1 ? 104 : 112; if (v === 2) this.put('wall', x, z, { w }); if (v === 1) this.low(i, z); }); this.pay(now, z, g); return g; } },
  // a canyon that splits around islands of rock: left or right, and they are not the same
  canyon: { from: 0, rows: [18, 26], row(z, g, n) { const q = Math.max(112, this.R.pace * .42), m = n % 13, split = m > 2 && m < 11, mid = Math.sin(this.phase + n * .4) * 26 * Math.min(1, n / 4), h = 128 - 14 * this.hard; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const k = r(.9, 1.3); this.put('rock', mid + s * (h + SHAPES.rock.w * k * (.5 + i * .82)), z + r(-14, 14), { k, h: r(64, 128) * (i ? 1.35 : 1), yaw: r(0, 6) }); }
    if (m === 3) this.hardSide = sgn(); const S = this.hardSide || 1; if (split) { const a = Math.min(1, (m - 2) / 3, (11 - m) / 3); this.put('rock', mid, z, { w: 34 + 30 * a, h: 40 + 60 * a + r(0, 24), dep: q * .9, yaw: 0 }); if (m === 6 || m === 9 && this.hard > .5) this.put('low', mid + S * 79, z, { w: 92 }); if (m > 3 && m < 10) this.coins(mid + S * 79, mid + S * 79, z, q, 3, () => m === 6 || m === 9 ? 27 : 10); } this.from = this.x; this.x = clamp(mid + (split ? -S * 79 : 0), -120, 120); return q; } },
  // thin columns: weave through anywhere
  forest: { from: 1500, rows: [9, 12], row(z, g) { g *= .74; this.to(this.x + r(-1, 1) * this.reach(g) * .9, 24); for (let x = -HALF + r(0, 34); x < HALF + 20; x += r(46, 66) - 9 * this.hard) if (Math.abs(x - this.x) > 25 && Math.abs(x - this.from) > 19) this.put('pillar', x, z + r(-40, 40)); this.maybe(z, g, 3); return g; } },
  // cranes sliding back and forth between the ways, never across them
  yard: { from: 2400, rows: [7, 10], row(z, g, n) { g *= 1.05; const now = this.ways(.16, .34, g); for (const s of [-1, 1]) this.put('mover', s * 54, z - g * .5, { mv: 10 }); now.forEach((v, i) => { if (v === 1) this.low(i, z); if (v === 2) this.put('mover', LANE[i], z, { mv: 26 }); }); if (n % 3 === 2) this.put('arch', 0, z - g * .25, { ghost: true }); this.pay(now, z, g); return g; } },
  // under the pipework, with something standing in one way or another
  tunnel: { from: 1500, rows: [16, 22], row(z, g, n) { this.put('arch', 0, z, { ghost: true }); if (this.left > 0) this.put('pipes', 0, z - 67, { ghost: true, y0: 82 }); const e = this.R.pace > 330 ? 3 : 2; if (n % e === 1 && n > 1) { const now = this.ways(.36, .26, 134 * e); now.forEach((v, i) => { if (v === 2) { this.put(any(['wall', 'mover']), LANE[i], z - 40, { w: 84 }); } if (v === 1) this.low(i, z - 40); }); this.pay(now, z - 40, 134 * e); } return 134; } },
  // low walls everywhere, a tall one to steer round now and then
  hurdles: { from: 1800, rows: [6, 8], row(z, g) { g *= 1.55; const now = this.ways(.22, .62, g); now.forEach((v, i) => { if (v === 1) this.low(i, z); if (v === 2) this.put('wall', LANE[i], z, { w: i === 1 ? 104 : 112 }); }); this.wait = 0; this.pay(now, z, g); return g; } },
  // room to breathe, and most of what there is to pick up
  open: { from: 0, rows: [4, 6], row(z, g, n) { const a = this.phase + n * .9; this.from = this.x; this.to(Math.sin(a) * 74, 30); if (n % 2 === 0) for (const s of [-1, 1]) if (Math.random() < .7) this.put(any(['rock', 'ruin']), s * r(118, 150), z, { k: r(.5, .8), yaw: r(0, 6) }); if (n > 0 && n % 2) this.coins(this.from, this.x, z, g * .85, 9); this.wait = 2; return g; } },
};
export const SECTIONS = SEC;
