// What fills the open sky: cloud banks you can hide in, and the fleets fighting on the horizon.
import * as THREE from 'three';
import { sfx } from './audio.js';
import { fbm } from './noise.js';
import { buildDreadnought, buildFrigate, setThrust } from './models.js';
const V = THREE.Vector3, rand = (a, b) => a + Math.random() * (b - a), _a = new V(), _b = new V();
// Three billows: bright where the light lands, grey underneath, with a lumpy edge.
let billows = null; const billow = k => (billows ||= [0, 1, 2].map(i => { const w = 192, c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'), I = g.createImageData(w, w), n = (x, y) => fbm(x / 44 + i * 9, y / 44, i * 5 + 2, 5); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x / w - .5, y / w - .5) * 2, v = n(x, y), a = Math.max(0, Math.min(1, (1 - d + (v - .5) * 1.0) * 1.7)) * Math.max(0, Math.min(1, (1 - d) * 5)), l = Math.max(.5, Math.min(1, .88 - (y / w - .5) * .5 + (v - n(x + 5, y + 9)) * .9)), q = (y * w + x) * 4; I.data[q] = I.data[q + 1] = I.data[q + 2] = l * 255; I.data[q + 3] = a * a * (3 - 2 * a) * 235; } g.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }))[k];
// A puff fades out as the camera reaches it, so flying through one never pops.
const puff = (color, opacity, k) => { const m = new THREE.SpriteMaterial({ map: billow(k), color, transparent: true, opacity, depthWrite: false }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.a*=smoothstep(12.,130.,length(vFogV));\n#include <fog_fragment>'); }; return m; };
export function buildBanks(planet, { gas, lite, r, ceiling, clear }) {
  const g = new THREE.Group(), L = [], base = new THREE.Color(planet.sky[2]), sun = new THREE.Color(planet.sun || '#fff'), top = [0, 1, 2].map(k => puff(base.clone().lerp(new THREE.Color('#fff'), .16).lerp(sun, .14), .8, k)), low = [0, 1, 2].map(k => puff(base.clone().multiplyScalar(.62), .7, k)), n = gas ? 11 : 6, N = lite ? 9 : 20;
  for (let i = 0, t = 0; i < n && t < 60; t++) {
    const a = i / n * 6.283 + r() * .8, d = 500 + r() * 1900, x = Math.cos(a) * d, z = Math.sin(a) * d, R = 120 + r() * 110, y = Math.min(ceiling - 140, 330 + r() * 280); if (!clear(x, z, R)) continue; i++;
    const b = { p: new V(x, y, z), rx: R * 1.5, ry: R * .62 }; L.push(b);
    for (let k = 0; k < N; k++) { const u = r() * 6.283, w = Math.sqrt(r()), h = r() * 2 - 1, s = new THREE.Sprite((h < -.3 ? low : top)[r() * 3 | 0]), q = R * (.85 - .3 * h) * (.7 + r() * .5); s.position.set(x + Math.cos(u) * w * b.rx * .85 * (1 - .35 * h), y + h * b.ry * .8, z + Math.sin(u) * w * b.rx * .85 * (1 - .35 * h)); s.scale.set(q * 1.7, q * 1.35, 1); g.add(s); }
  }
  return { g, L };
}
// 0 outside, 1 well inside
export const bankAt = (L, p) => { let m = 0; for (const b of L) { const x = (p.x - b.p.x) / b.rx, y = (p.y - b.p.y) / b.ry, z = (p.z - b.p.z) / b.rx, d = x * x + y * y + z * z; if (d < 1) m = Math.max(m, Math.min(1, (1 - d) * 2.2)); } return m; };

// Your fleet holds theirs off while you work. Nobody out there can reach you, and you cannot reach them.
export class FarBattle {
  constructor(scene, fx, ships, side) {
    this.fx = fx; this.t = 1; this.a = []; this.e = []; const at = new V(side * 1700, 900, -4100), put = (L, o, x, y, z, s, yaw) => { o.position.set(at.x + x, at.y + y, at.z + z); o.rotation.y = yaw; o.scale.setScalar(s); o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = false; }); setThrust(o, .8); scene.add(o); L.push(o); };
    for (let i = 0; i < ships; i++) put(this.a, buildFrigate(i % 3), -900 - (i % 2) * 260, i * 120 - 90, i * 210 - 200, 4.6, -1.35 + i * .1);
    put(this.e, buildDreadnought(1), 820, 60, -120, 1.9, 1.5); if (ships > 1) put(this.e, buildFrigate(1), 560, -190, 260, 4.2, 1.7);
  }
  update(dt, near) {
    for (const [L, k] of [[this.a, 1], [this.e, -1]]) for (const o of L) o.position.x += k * 5 * dt;
    if ((this.t -= dt) > 0) return; this.t = rand(.12, .75); const mine = Math.random() < .5, A = mine ? this.a : this.e, B = mine ? this.e : this.a, f = A[Math.random() * A.length | 0], to = B[Math.random() * B.length | 0];
    _a.copy(f.position).add(_b.set(rand(-90, 90), rand(-20, 40), rand(-60, 60))); const hit = to.position.clone().add(_b.set(rand(-170, 170), rand(-60, 70), rand(-90, 90)));
    this.fx.ray(_a.clone(), hit, 5, mine ? '#9fd8ff' : '#ff6a3a', .22); this.fx.flash(_a, 110, mine ? '#cfe8ff' : '#ffb08a', .12); this.fx.flash(hit, rand(120, 260), '#ffd9a0', .22);
    if (Math.random() < .12) { this.fx.explode(hit, 7); if (near) sfx('bigboom', .1); }
  }
}
