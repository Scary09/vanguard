// How things move in scenes: smooth paths through several points, a camera with weight, and shake that is a tremor and not noise.
import * as THREE from 'three';
import { save } from './save.js';
const V = THREE.Vector3, h = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, _r = new V();
// smooth random wandering, from -1 to 1
export const wob = (t, seed = 0) => { const i = Math.floor(t), f = t - i, u = f * f * f * (f * (f * 6 - 15) + 10), k = seed * 57.3; return (h(i + k) * (1 - u) + h(i + 1 + k) * u) * 2 - 1; };
export const smooth = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * k * (k * (k * 6 - 15) + 10); };
// a curve through [time, value] points that never changes speed abruptly
export function track(...K) {
  const n = K.length, m = K.map((k, i) => i === 0 || i === n - 1 ? 0 : (K[i + 1][1] - K[i - 1][1]) / (K[i + 1][0] - K[i - 1][0]));
  for (let i = 1; i < n - 1; i++) if ((K[i][1] - K[i - 1][1]) * (K[i + 1][1] - K[i][1]) <= 0) m[i] = 0; // no overshoot at a turning point
  return t => { if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (t > K[i + 1][0]) i++; const [a, p] = K[i], [b, q] = K[i + 1], d = b - a, s = (t - a) / d, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * p + (s3 - 2 * s2 + s) * d * m[i] + (3 * s2 - 2 * s3) * q + (s3 - s2) * d * m[i + 1]; };
}
// A tremor: strong hits shake fast and wide, then die away smoothly. a is 0 to 1.
export function tremble(cam, t, a, size = 1) {
  if (!save.settings.shake || a <= 0) return; const s = Math.min(1.2, a) ** 2, f = t * 15; _r.set(wob(f, 1), wob(f, 2), wob(f, 3) * .5).multiplyScalar(s * size); cam.position.add(_r.applyQuaternion(cam.quaternion)); cam.rotateZ(wob(f * .8, 4) * s * .05); cam.rotateX(wob(f, 5) * s * .012); cam.rotateY(wob(f, 6) * s * .012);
}
// The operator: the camera is pulled towards where it should be, so it starts, stops and turns with weight.
export class Rig {
  constructor() { this.p = new V(); this.pv = new V(); this.l = new V(); this.lv = new V(); this.f = 50; this.fv = 0; this.r = 0; this.rv = 0; this.t = 0; this.a = 0; }
  cut(p, l, fov, roll = 0) { this.p.copy(p); this.l.copy(l); this.pv.set(0, 0, 0); this.lv.set(0, 0, 0); this.f = fov; this.r = roll; this.fv = this.rv = 0; }
  hit(a) { this.a = Math.min(1.15, Math.max(this.a, a)); }
  go(p, l, fov, roll, dt, hz = 1.6, look = 2.6) {
    const n = Math.max(1, Math.ceil(dt * 120)), d = dt / n; for (let i = 0; i < n; i++) { const w = hz * 6.2832, q = look * 6.2832; for (const k of ['x', 'y', 'z']) { this.pv[k] += ((p[k] - this.p[k]) * w * w - 1.9 * w * this.pv[k]) * d; this.p[k] += this.pv[k] * d; this.lv[k] += ((l[k] - this.l[k]) * q * q - 1.9 * q * this.lv[k]) * d; this.l[k] += this.lv[k] * d; } this.fv += ((fov - this.f) * 260 - 22 * this.fv) * d; this.f += this.fv * d; this.rv += ((roll - this.r) * 60 - 13 * this.rv) * d; this.r += this.rv * d; }
  }
  put(cam, dt, size = 1, hand = 1) { // hand: how much the operator breathes, in units of the scene
    this.t += dt; this.a = Math.max(0, this.a - dt * .95); const T = this.t * .55; cam.up.set(0, 1, 0); cam.position.copy(this.p); cam.position.x += wob(T, 11) * hand; cam.position.y += wob(T, 12) * hand * .7; cam.lookAt(this.l); cam.rotateZ(this.r + wob(T * .8, 13) * .006); tremble(cam, this.t, this.a, size * 4);
    if (Math.abs(cam.fov - this.f) > .02) { cam.fov = Math.min(120, Math.max(12, this.f)); cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
  }
}
// A person holding the camera. Give it a camera that has already been placed and aimed: it adds breath, a slight lag on fast pans,
// and a settle after every cut. hand is how far it sways, in units of the scene. Returns the field of view to use.
const _oq = new THREE.Quaternion();
export class Op {
  constructor() { this.P = new V(); this.q = new THREE.Quaternion(); this.step = 0; this.s = 0; this.t = 0; this.n = 0; this.on = false; }
  hold(cam, fov, dt, hand = .12, amp = 0, size = 4) {
    const d = cam.position.distanceTo(this.P), cut = !this.on || d > 5 + this.step * 5 && d > hand * 30; this.t += dt; if (cut) { this.s = 0; this.n++; this.step = 0; this.q.copy(cam.quaternion); } else { this.s += dt; this.step += (d - this.step) * .5; this.q.slerp(cam.quaternion, 1 - Math.exp(-30 * dt)); } this.on = true; this.P.copy(cam.position); _oq.copy(this.q);
    const T = this.t * .5, k = Math.exp(-this.s * 2.4), sg = this.n % 2 ? 1 : -1, o = this.n * 5; cam.quaternion.copy(_oq); _r.set(wob(T, 21 + o), wob(T, 22 + o) * .7, k * 1.5).multiplyScalar(hand).applyQuaternion(cam.quaternion); cam.position.add(_r); cam.rotateX(wob(T * .9, 23 + o) * .0045); cam.rotateY(wob(T * .8, 24 + o) * .0055); cam.rotateZ(wob(T * .6, 25 + o) * .009 + k * .018 * sg); tremble(cam, this.t, amp, size); return fov * (1 + .045 * k - .008 * Math.min(6, this.s));
  }
}
