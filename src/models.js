// Every model in the game is built here from code. Forward is -Z.
// Each model is merged into two meshes (hull + glow) to keep draw calls low on phones.
import { planetMaps } from './planets.js';
import * as THREE from 'three';
import { touch } from './air.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm, rng } from './noise.js';

/* ---------- shared textures and materials ---------- */
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const PT = 512, reliefC = Object.assign(document.createElement('canvas'), { width: PT, height: PT }), glossC = Object.assign(document.createElement('canvas'), { width: PT, height: PT });
const panelTex = canvasTex(PT, PT, (g, w) => {
  const r = rng(7), b = reliefC.getContext('2d'), m = glossC.getContext('2d'), U = w / 16; g.fillStyle = '#e4e4e2'; g.fillRect(0, 0, w, w); b.fillStyle = '#808080'; b.fillRect(0, 0, w, w); m.fillStyle = '#b4b4b4'; m.fillRect(0, 0, w, w);
  const plate = (x, y, pw, ph, seam) => { const v = 188 + r() * 62 | 0, h = 96 + r() * 80 | 0, q = 120 + r() * 120 | 0; g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(x, y, pw, ph); b.fillStyle = `rgb(${h},${h},${h})`; b.fillRect(x, y, pw, ph); m.fillStyle = `rgb(${q},${q},${q})`; m.fillRect(x, y, pw, ph); g.strokeStyle = 'rgba(16,18,20,.72)'; g.lineWidth = seam; g.strokeRect(x, y, pw, ph); b.strokeStyle = '#141414'; b.lineWidth = seam + 1; b.strokeRect(x, y, pw, ph); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.strokeRect(x + seam, y + seam, pw - seam * 2, ph - seam * 2); };
  for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x += 4) { if (r() < .4) plate(x * U, y * U, 4 * U, 4 * U, 2.5); else if (r() < .5) { plate(x * U, y * U, 2 * U, 4 * U, 2); plate((x + 2) * U, y * U, 2 * U, 4 * U, 2); } else { plate(x * U, y * U, 4 * U, 2 * U, 2); plate(x * U, (y + 2) * U, 2 * U, 2 * U, 2); plate((x + 2) * U, (y + 2) * U, 2 * U, 2 * U, 2); } }
  for (let i = 0; i < 46; i++) plate((r() * 60 | 0) * U / 4, (r() * 60 | 0) * U / 4, (2 + (r() * 5 | 0)) * U / 4, (1 + (r() * 4 | 0)) * U / 4, 1); // access hatches
  for (let i = 0; i < 16; i++) { const x = (r() * 28 | 0) * U / 2, y = (r() * 28 | 0) * U / 2; for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(14,16,18,.8)'; g.fillRect(x, y + k * 5, U, 2.4); b.fillStyle = '#0c0c0c'; b.fillRect(x, y + k * 5, U, 2.6); } } // vents
  for (let y = 0; y < 16; y += 2) for (let x = 0; x < 16; x += 2) for (const [a, c] of [[5, 5], [U * 2 - 7, 5], [5, U * 2 - 7], [U * 2 - 7, U * 2 - 7]]) if (r() > .3) { g.fillStyle = 'rgba(26,26,28,.7)'; g.fillRect(x * U + a, y * U + c, 2.4, 2.4); b.fillStyle = '#e8e8e8'; b.fillRect(x * U + a, y * U + c, 3, 3); }
  for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * w, q = 5 + r() * 22, o = g.createRadialGradient(x, y, 0, x, y, q), a = .16 + r() * .34; o.addColorStop(0, `rgba(112,58,28,${a})`); o.addColorStop(1, 'rgba(112,58,28,0)'); g.fillStyle = o; g.fillRect(x - q, y - q, q * 2, q * 2); g.fillStyle = 'rgba(70,40,24,.16)'; g.fillRect(x - 1, y, 2 + r() * 3, 16 + r() * 60); }
  for (let i = 0; i < 130; i++) { g.strokeStyle = `rgba(250,250,246,${.1 + r() * .28})`; g.lineWidth = .6 + r(); g.beginPath(); const x = r() * w, y = r() * w; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 34, y + (r() - .5) * 12); g.stroke(); } // scratches
});
const dataTex = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
panelTex.wrapS = panelTex.wrapT = THREE.RepeatWrapping; panelTex.anisotropy = 8;

export const glowTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(255,255,255,.65)');
  gr.addColorStop(.45, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
export const cloudTex = canvasTex(256, 256, (g, w) => {
  const img = g.createImageData(w, w);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot(x / w - .5, y / w - .5) * 2, n = fbm(x / 38, y / 38, 3, 5);
    const a = Math.max(0, (1 - d) * 1.5 * (n * 1.7 - .42));
    const i = (y * w + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.min(1, a) * 220;
  }
  g.putImageData(img, 0, 0);
});

// One lumpy puff for smoke and fire: red is how lit it is, alpha its shape.
export const puffTex = canvasTex(256, 256, (g, w) => {
  const img = g.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const u = x / w - .5, v = y / w - .5, d = Math.hypot(u, v) * 2, n = fbm(x / 34, y / 34, 6, 5), b = fbm(x / 34 + .35, y / 34 + .45, 6, 5), a = Math.min(1, Math.max(0, (1 - d * d) * 1.5 + (n - .5) * 2.6 - .38)), l = Math.min(1, Math.max(0, .58 + (n - b) * 5 + (n - .5) * .9)), i = (y * w + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = l * 255; img.data[i + 3] = a * a * (3 - 2 * a) * 235; } g.putImageData(img, 0, 0);
}, false);
// Tiling grit for terrain, so the ground reads as rock up close.
export const groundTex = canvasTex(256, 256, (g, w) => {
  const img = g.createImageData(w, w), f = (x, y) => fbm(x / 21, y / 21, 4, 5), s = t => t * t * (3 - 2 * t); // cross-faded so it tiles
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const u = s(x / w), t = s(y / w), n = (f(x + w, y + w) * (1 - u) + f(x, y + w) * u) * (1 - t) + (f(x + w, y) * (1 - u) + f(x, y) * u) * t, v = Math.min(255, Math.max(0, 128 + (n - .5) * 430 + (Math.random() - .5) * 38)) * .5 + 118, i = (y * w + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
// Soft tiling noise for skies and clouds: red large shapes, green detail.
export const skyNoise = canvasTex(256, 256, (g, w) => { const img = g.createImageData(w, w), s = t => t * t * (3 - 2 * t), T = (x, y, k, z) => { const f = (a, b) => fbm(a / k, b / k, z, 5), u = s(x / w), v = s(y / w); return (f(x + w, y + w) * (1 - u) + f(x, y + w) * u) * (1 - v) + (f(x + w, y) * (1 - u) + f(x, y) * u) * v; }; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; img.data[i] = Math.min(255, Math.max(0, (T(x, y, 62, 2) - .5) * 2.3 + .5) * 255); img.data[i + 1] = Math.min(255, Math.max(0, (T(x, y, 21, 8) - .5) * 2.3 + .5) * 255); img.data[i + 2] = 0; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); }, false);
skyNoise.wrapS = skyNoise.wrapT = THREE.RepeatWrapping;
groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.anisotropy = 4; groundTex.repeat.set(44, 44);

// phones: raised detail fades with distance, where it would only break up into speckle
if (touch) THREE.ShaderChunk.bumpmap_pars_fragment = THREE.ShaderChunk.bumpmap_pars_fragment.replace('return vec2( dBx, dBy );', 'return vec2( dBx, dBy ) * .8 * ( 1. - smoothstep( 50., 260., length( vViewPosition ) ) );');
export const hullMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: panelTex, bumpMap: dataTex(reliefC), bumpScale: 1.6, roughnessMap: dataTex(glossC), metalness: .58, roughness: .82 });
// A coloured light along the edges of a hull, so dark paint still reads against a dark sky.
const rims = {}; export function rim(g, c, k) {
  const m = rims[c + k] ||= (() => { const m = hullMat.clone(), u = { rimC: { value: new THREE.Color(c).multiplyScalar(k) } }; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimC;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat rf=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=rimC*(.12+rf*rf*1.5)+diffuseColor.rgb*.16*length(rimC);'); }; m.customProgramCacheKey = () => 'rim'; return m; })();
  g.traverse(o => { if (o.isMesh && o.material === hullMat) o.material = m; }); return g;
}
export const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.1, 2.1, 2.1) }); // above 1 so it blooms
export const flameGeo = (() => { const g = new THREE.ConeGeometry(1, 1, 10, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, .5); return g; })();
const flameMats = {};
export const flameMat = c => flameMats[c] ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.4), transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const spriteMats = {};
export const glowSprite = (c, size, opacity = 1) => {
  const m = spriteMats[c + opacity] ||= new THREE.SpriteMaterial({ map: glowTex, color: c, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); return s;
};

/* ---------- geometry kit ---------- */
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
const cylZ = (front, back, len, n = 10) => { const g = new THREE.CylinderGeometry(back, front, len, n); g.rotateX(Math.PI / 2); return g; };
const triGeo = v => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g; };

// Loft an n-sided body through sections [z, halfWidth, halfHeight, y].
function loft(sec, n = 8) {
  const k = 1 / Math.cos(Math.PI / n), v = [];
  const P = (s, i) => { const a = (i + .5) / n * Math.PI * 2; return [Math.cos(a) * s[1] * k, Math.sin(a) * s[2] * k + (s[3] || 0), s[0]]; };
  for (let j = 0; j < sec.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = P(sec[j], i), b = P(sec[j], i + 1), c = P(sec[j + 1], i), d = P(sec[j + 1], i + 1);
    v.push(...a, ...b, ...c, ...b, ...d, ...c);
  }
  const f = sec[0], e = sec[sec.length - 1];
  for (let i = 0; i < n; i++) {
    v.push(0, f[3] || 0, f[0], ...P(f, i + 1), ...P(f, i));
    v.push(0, e[3] || 0, e[0], ...P(e, i), ...P(e, i + 1));
  }
  const quads = []; for (let j = 0; j < sec.length - 1; j++) for (let i = 0; i < n; i++) quads.push([P(sec[j], i), P(sec[j], i + 1), P(sec[j + 1], i), P(sec[j + 1], i + 1), [0, ((sec[j][3] || 0) + (sec[j + 1][3] || 0)) / 2, (sec[j][0] + sec[j + 1][0]) / 2]]);
  return Object.assign(triGeo(v), { quads });
}
// Convex slab from a root edge to a tip edge. root/tip = [x, y, zFront, zBack, thickness]. Thickness is vertical unless fin.
function slab(root, tip, fin = false) {
  const ring = ([x, y, a, b, t]) => { const m = a + (b - a) * .4, o = fin ? [t, 0] : [0, t]; return [[x, y, a], [x + o[0], y + o[1], m], [x, y, b], [x - o[0], y - o[1], m]]; };
  const A = ring(root), B = ring(tip), c = new THREE.Vector3(), all = [...A, ...B];
  all.forEach(p => c.add(new THREE.Vector3(...p))); c.multiplyScalar(1 / 8);
  const v = [], e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), q = new THREE.Vector3();
  const tri = (p, r, s) => {
    e1.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]); e2.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); q.set(p[0] - c.x, p[1] - c.y, p[2] - c.z);
    if (e1.cross(e2).dot(q) >= 0) v.push(...p, ...r, ...s); else v.push(...p, ...s, ...r);
  };
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri(A[i], A[j], B[i]); tri(A[j], B[j], B[i]); }
  tri(A[0], A[1], A[2]); tri(A[0], A[2], A[3]); tri(B[0], B[1], B[2]); tri(B[0], B[2], B[3]);
  return Object.assign(triGeo(v), { wing: true, quads: [0, 1, 2, 3].map(i => [A[i], A[(i + 1) % 4], B[i], B[(i + 1) % 4], [c.x, c.y, c.z]]) });
}

// Raised armour: each face is split into cells, and most cells get a thin inset plate in a slightly different tone.
function armor(geo, r, fine) {
  const out = [[], [], []], v = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let big = 0; for (const q of geo.quads) big = Math.max(big, len(q[0], q[1]), len(q[2], q[3]));
  for (const [a, b, c, d, o] of geo.quads) {
    const w = (len(a, b) + len(c, d)) / 2, L = (len(a, c) + len(b, d)) / 2; if (w < big * .22 || L < big * .15) continue; const N = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])); if (N.lengthSq() < 1e-9) continue; N.normalize(); if (N.dot(new THREE.Vector3((a[0] + d[0]) / 2 - o[0], (a[1] + d[1]) / 2 - o[1], (a[2] + d[2]) / 2 - o[2])) < 0) N.negate();
    const nu = geo.wing ? 1 : Math.max(1, Math.round(fine)), nv = Math.min(9, Math.max(1, Math.round(L / w * nu * .8))), at = (u, t) => v(v(a, b, u), v(c, d, u), t);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      if (r() < .3) continue; const g = .07 + r() * .09, u0 = (i + g) / nu, u1 = (i + 1 - g) / nu, t0 = (j + g) / nv, t1 = (j + 1 - g) / nv, h = Math.min(w, L) / nu * (geo.wing ? .022 : .035 + r() * .05), base = [at(u0, t0), at(u1, t0), at(u1, t1), at(u0, t1)], k = .012, m = at((u0 + u1) / 2, (t0 + t1) / 2), top = base.map(p => { const q = v(p, m, .1); return [q[0] + N.x * h, q[1] + N.y * h, q[2] + N.z * h]; }), O = out[r() * 3 | 0];
      const tri = (p, q, s) => { const x = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).cross(new THREE.Vector3(s[0] - p[0], s[1] - p[1], s[2] - p[2])), y = new THREE.Vector3((p[0] + q[0] + s[0]) / 3 - m[0] + N.x * k, (p[1] + q[1] + s[1]) / 3 - m[1] + N.y * k, (p[2] + q[2] + s[2]) / 3 - m[2] + N.z * k); if (x.dot(y) >= 0) O.push(...p, ...q, ...s); else O.push(...p, ...s, ...q); };
      tri(top[0], top[1], top[2]); tri(top[0], top[2], top[3]); for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; tri(base[e], base[f], top[e]); tri(base[f], top[f], top[e]); }
    }
  }
  return out;
}
const tone = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1);
class Kit {
  constructor(uv = .12, fine = 1) { this.fine = fine; this.r = rng(11); this.solid = []; this.glow = []; this.uv = uv; this.hull = []; this.late = []; this.n = 0; }
  // Where a line coming in from outside first meets the hull. d points outward. Null when there is no hull there.
  surface(p, d, reach = Infinity) {
    let best = -Infinity; for (const T of this.hull) { const [lo, hi, a] = T; let out = false; for (let k = 0; k < 3; k++) if (Math.abs(d[k]) < 1e-6 && (p[k] < lo[k] || p[k] > hi[k])) { out = true; break; } if (out) continue;
      for (let i = 0; i < a.length; i += 9) { const ex = a[i + 3] - a[i], ey = a[i + 4] - a[i + 1], ez = a[i + 5] - a[i + 2], fx = a[i + 6] - a[i], fy = a[i + 7] - a[i + 1], fz = a[i + 8] - a[i + 2], hx = d[1] * fz - d[2] * fy, hy = d[2] * fx - d[0] * fz, hz = d[0] * fy - d[1] * fx, q = ex * hx + ey * hy + ez * hz; if (Math.abs(q) < 1e-9) continue;
        const sx = p[0] - a[i], sy = p[1] - a[i + 1], sz = p[2] - a[i + 2], u = (sx * hx + sy * hy + sz * hz) / q; if (u < 0 || u > 1) continue; const gx = sy * ez - sz * ey, gy = sz * ex - sx * ez, gz = sx * ey - sy * ex, v = (d[0] * gx + d[1] * gy + d[2] * gz) / q; if (v < 0 || u + v > 1) continue; const t = (fx * gx + fy * gy + fz * gz) / q; if (t > best && t <= reach) best = t; } }
    return best === -Infinity ? null : p.map((c, k) => c + d[k] * best);
  }
  // reach: how far out along sit to look. sit: an outward direction. The piece is moved along it until it rests on the hull (sink: how much of its depth goes in), and left out where there is no hull. hull: other pieces may sit on this one; lofted bodies always count.
  add(geo, color, o = {}) {
    geo.boundingBox || geo.computeBoundingBox(); const B = geo.boundingBox, D = [B.max.x - B.min.x, B.max.y - B.min.y, B.max.z - B.min.z];
    if (o.sit) { const d = o.sit, h = this.surface(o.p, d, o.reach); if (!h) return this; const deep = Math.abs(d[0]) * D[0] + Math.abs(d[1]) * D[1] + Math.abs(d[2]) * D[2]; o = { ...o, p: h.map((c, k) => c + d[k] * deep * (.5 - (o.sink ?? .4))) }; }
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))),
      Array.isArray(o.s) ? new THREE.Vector3(...o.s) : new THREE.Vector3().setScalar(o.s || 1));
    { const e = .0005 / this.uv * (this.n++ * 7 % 13 + (o.glow ? 15 : 0)), c = [0, 1, 2].map(i => (B.min.getComponent(i) + B.max.getComponent(i)) / 2), g = D.map(q => q > 1e-6 ? 1 + Math.min(2 * e / q, .2) : 1); m.multiply(new THREE.Matrix4().makeTranslation(...c)).multiply(new THREE.Matrix4().makeScale(...g)).multiply(new THREE.Matrix4().makeTranslation(-c[0], -c[1], -c[2])); } // no two pieces ever share a surface: each is a hair bigger than the last, lights most of all
    if (o.hull ?? (geo.quads && !geo.wing && !o.glow)) for (const mm of o.mirror ? [m, MIRROR.clone().multiply(m)] : [m]) { const a = (geo.index ? geo.toNonIndexed() : geo).attributes.position.clone().applyMatrix4(mm).array, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < a.length; i++) { const k = i % 3; if (a[i] < lo[k]) lo[k] = a[i]; if (a[i] > hi[k]) hi[k] = a[i]; } this.hull.push([lo, hi, a]); }
    Kit.tap?.(this, geo, m, color, o);
    this.#push(geo, color, m, o.glow);
    if (o.mirror) this.#push(geo, color, MIRROR.clone().multiply(m), o.glow);
    if (geo.quads && !o.glow && !o.plain && color !== GLASS) armor(geo, this.r, this.fine).forEach((v, i) => { if (!v.length) return; const g = triGeo(v), c = tone(color, [.78, 1.12, 1.34][i]); this.#push(g, c, m); if (o.mirror) this.#push(g, c, MIRROR.clone().multiply(m)); });
    return this;
  }
  // The outermost solid surface on the vertical line through x, z. up: 1 looks down from above, -1 looks up from below. Everything built so far counts.
  top(x, z, up = 1, lim = Infinity) {
    let best = null; for (const g of this.solid) { g.boundingBox || g.computeBoundingBox(); const B = g.boundingBox; if (x < B.min.x || x > B.max.x || z < B.min.z || z > B.max.z) continue; const a = g.attributes.position.array;
      for (let i = 0; i < a.length; i += 9) { const x0 = a[i], z0 = a[i + 2], ax = a[i + 3] - x0, az = a[i + 5] - z0, bx = a[i + 6] - x0, bz = a[i + 8] - z0, q = ax * bz - bx * az; if (Math.abs(q) < 1e-9) continue; const u = ((x - x0) * bz - bx * (z - z0)) / q, v = (ax * (z - z0) - (x - x0) * az) / q; if (u < 0 || v < 0 || u + v > 1) continue; const y = a[i + 1] + u * (a[i + 4] - a[i + 1]) + v * (a[i + 7] - a[i + 1]); if (y * up <= lim * up && (best === null || y * up > best * up)) best = y; } }
    return best;
  }
  // Puts a gun or a node on the hull: finds the real surface under its whole footprint, builds a base from the lowest point up to the highest, and moves the point there.
  seat(p, r, c = '#2a2b2e', c2 = '#4b4e52') {
    const up = p[1] < 0 ? -1 : 1, Y = []; for (let i = 0; i < 17; i++) { const a = i * .785, d = i === 16 ? 0 : i < 8 ? r : r * .55, y = this.top(p[0] + Math.cos(a) * d, p[2] + Math.sin(a) * d, up, p[1] + up * 14); if (y !== null) Y.push(y * up); }
    if (!Y.length) throw new Error('nothing under a mount at ' + p); const hi = Math.max(-1, ...Y), lo = Math.min(...Y), h = hi - lo + 4; p[1] = (hi + 1.5) * up; const at = y => [p[0], y * up, p[2]], turn = up < 0 ? [Math.PI, 0, 0] : [0, 0, 0];
    this.add(cyl(r * 1.06, r * 1.2, h, 12), c, { p: at(hi + .6 - h / 2), r: turn }).add(cyl(r * 1.16, r * 1.16, 1, 12), c2, { p: at(hi + .8), r: turn }); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5; this.add(box(1.6, h * .9, 2.6), c2, { p: [p[0] + Math.cos(a) * r * 1.12, (hi + .6 - h * .45) * up, p[2] + Math.sin(a) * r * 1.12], r: [0, -a, 0] }); } return p;
  }
  #push(geo, color, m, glow) {
    const src = geo.index ? geo.toNonIndexed() : geo.clone();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', src.attributes.position); g.applyMatrix4(m);
    const p = g.attributes.position.array;
    if (m.determinant() < 0) for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; }
    g.computeVertexNormals();
    const n = g.attributes.normal.array, cnt = p.length / 3, uv = new Float32Array(cnt * 2), col = new Float32Array(cnt * 3), c = new THREE.Color(color);
    for (let i = 0; i < cnt; i++) {
      const x = Math.abs(n[i * 3]), y = Math.abs(n[i * 3 + 1]), z = Math.abs(n[i * 3 + 2]);
      const [a, b] = y >= x && y >= z ? [0, 2] : x >= z ? [2, 1] : [0, 1];
      uv[i * 2] = p[i * 3 + a] * this.uv; uv[i * 2 + 1] = p[i * 3 + b] * this.uv;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    (glow ? this.glow : this.solid).push(g);
  }
  build() {
    for (const f of this.late.splice(0)) f(); this.hull = [];
    const grp = new THREE.Group();
    if (this.solid.length) { const q = new THREE.Mesh(mergeGeometries(this.solid), hullMat); q.castShadow = q.receiveShadow = true; grp.add(q); }
    if (this.glow.length) grp.add(new THREE.Mesh(mergeGeometries(this.glow), glowMat));
    return grp;
  }
}
export { Kit, loft, slab, box, cyl, cylZ, triGeo, tone };
// Build once, then clone cheaply (geometry is shared).
const cache = {};
export const cached = (k, f) => { const g = (cache[k] ||= f()); const c = g.clone(); c.userData = { ...g.userData }; return c; };

/* ---------- fighters ---------- */
const GUN = '#2b2e33', DARK = '#33373d', GLASS = '#10202c';
// Ring of petals around an engine, with a hot disc inside.
function nozzle(k, x, y, z, r, c = '#3a3d40', glow = '#ffd9a8') { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; k.add(box(r * .56, r * .16, r * 1.5), i % 2 ? c : tone(c, .7), { p: [x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16, z - r * .1], r: [0, 0, a + Math.PI / 2] }); } k.add(cylZ(r * 1.36, r * 1.28, r * .4, 14), tone(c, .8), { p: [x, y, z - r * .95] }).add(cylZ(r * 1.02, r * 1.02, r * .16, 14), '#17181a', { p: [x, y, z + r * .02] }).add(cylZ(r * .84, r * .84, r * .1, 14), glow, { p: [x, y, z + r * .1], glow: true }).add(cylZ(r * .22, r * .34, r * .5, 8), '#1d1f21', { p: [x, y, z + r * .3] }); }
export function finish(kit, engines, guns, flame) {
  for (const [x, y, z, r] of engines) nozzle(kit, x, y, z, r, '#3a3d40', flame); for (const [x, y, z] of guns) kit.add(cylZ(.18, .2, .5, 10), '#1a1c1e', { p: [x, y, z + .06] }).add(box(.34, .3, .9), '#2f3236', { p: [x, y, z + 1.5] });
  const g = kit.build(); g.userData = { engines, guns, flame }; return g;
}
// Exposed machinery shared by every fighter: ribs, pipes, vents, thruster blocks and pistons.
export function mech(k, o) { k.late.push(() => fitMech(k, o)); } // fitted last, once there is a hull to fit it to
function fitMech(k, { w, y, z0, z1, c = '#2b2d30', a = '#b9782f' }) {
  const L = z1 - z0, n = Math.max(3, L / 1.1 | 0);
  for (let i = 0; i < n; i++) k.add(box(.2, .5, .34), c, { p: [w, y + .1, z0 + (i + .5) * L / n], r: [0, 0, -.3], mirror: true, sit: [1, 0, 0] });
  k.add(cylZ(.09, .09, L * .9, 6), '#7a5a3c', { p: [w * .72, y + .5, (z0 + z1) / 2], mirror: true, sit: [0, 1, 0], sink: .5 }).add(cylZ(.06, .06, L * .7, 6), '#4b4e50', { p: [w * .5, y + .62, (z0 + z1) / 2 + .3], mirror: true, sit: [0, 1, 0], sink: .4 });
  k.add(box(.7, .4, 1.1), c, { p: [w * .55, y - .72, z0 + L * .3], mirror: true, sit: [0, -1, 0] }).add(cylZ(.13, .13, 1.5, 6), '#8d8f8c', { p: [w * .55, y - .72, z0 + L * .3 + .9], mirror: true, sit: [0, -1, 0], sink: .3 });
  k.add(box(.5, .5, .8), c, { p: [w, y - .3, z1 - .9], mirror: true, sit: [1, 0, 0], sink: .55 }).add(box(.16, .22, .44), a, { p: [w, y - .3, z1 - 1.5], glow: true, mirror: true, sit: [1, 0, 0], sink: .5 });
}
export const BUILD = {
  kestrel() {
    const k = new Kit(.12, 1), H = '#777a76', H2 = '#4a4d4d', A = '#b9782f'; mech(k, { w: 2, y: .1, z0: -1, z1: 4.6 }); k.add(box(1.5, .5, 2.2), '#3a3d3e', { p: [0, .95, 1.4] }).add(box(.9, .9, 1.6), '#3a3d3e', { p: [3, -.1, 2.6], mirror: true });
    k.add(loft([[-7.4, .12, .1, -.1], [-5, .55, .42, 0], [-2.2, .95, .72, .1], [1.2, 1.25, .85, .1], [4.6, 1.1, .7, .1]]), H);
    k.add(loft([[-4.1, .12, .08, .5], [-3, .42, .42, .62], [-1.4, .5, .5, .78], [.6, .2, .22, .85]]), GLASS);
    k.add(loft([[-1.6, .55, .5, 0], [2, .7, .62, 0], [5.2, .55, .52, 0]], 8), H2, { p: [1.45, -.05, 0], mirror: true });
    k.add(box(.7, .62, .12), '#14171a', { p: [1.45, -.05, -1.62], mirror: true });
    k.add(slab([1.6, 0, -1.2, 3.8, .2], [6.6, -.35, 2.4, 4.4, .06]), H, { mirror: true });
    k.add(slab([4.7, -.14, 1.35, 1.95, .16], [6.64, -.35, 2.36, 2.9, .1]), A, { mirror: true });
    k.add(slab([1.5, .4, 2.6, 5, .1], [2.5, 2.5, 4.4, 5.6, .05], true), H2, { mirror: true });
    k.add(slab([2.2, 1.9, 4, 5.4, .1], [2.52, 2.55, 4.42, 5.62, .07], true), A, { mirror: true });
    k.add(cylZ(.1, .13, 3), GUN, { p: [2.5, -.3, -1.4], mirror: true });
    k.add(cylZ(.16, .16, 2.2, 8), '#d9d6cd', { p: [4.2, -.62, 2.1], mirror: true }).add(cylZ(.05, .16, .6, 8), '#c7502c', { p: [4.2, -.62, .7], mirror: true }).add(box(.12, .4, 1), H2, { p: [4.2, -.36, 2.1], mirror: true }).add(box(.6, .04, .4), '#6a6c6a', { p: [4.2, -.62, 3], mirror: true }).add(box(.04, .6, .4), '#6a6c6a', { p: [4.2, -.62, 3], mirror: true });
    k.add(box(.5, .06, 2.4), A, { p: [0, .98, 2.6] });
    k.add(box(.09, .5, .09), H2, { p: [.5, 1.05, -2], mirror: true }).add(box(1.02, .07, .09), H2, { p: [0, 1.32, -1.5] }).add(box(.95, .07, .09), H2, { p: [0, 1.12, -2.8] }); // canopy frame
    k.add(box(.5, .5, 2.6), H2, { p: [1.45, .62, 1.2], mirror: true }).add(box(.42, .1, .5), A, { p: [1.45, .9, .3], mirror: true }); for (let i = 0; i < 5; i++) k.add(box(.44, .05, .16), '#141618', { p: [1.45, .89, 1 + i * .32], mirror: true });
    for (const [x, y] of [[3.2, -.62], [5.2, -.7]]) k.add(cylZ(.05, .15, .6, 8), '#c7502c', { p: [x, y, .4], mirror: true }).add(cylZ(.15, .15, 2.2, 8), '#c9c6bd', { p: [x, y, 1.8], mirror: true }).add(box(.6, .04, .4), '#6a6c6a', { p: [x, y, 2.7], mirror: true }).add(box(.04, .6, .4), '#6a6c6a', { p: [x, y, 2.7], mirror: true }).add(box(.12, .34, 1), H2, { p: [x, y + .3, 1.8], mirror: true });
    k.add(box(1.7, .07, .6), H2, { p: [4.1, -.12, 4.05], r: [.12, .12, -.07], mirror: true }).add(box(.16, .1, .5), '#ff4a30', { p: [6.6, -.33, 3.2], glow: true }).add(box(.16, .1, .5), '#3cff8a', { p: [-6.6, -.33, 3.2], glow: true }).add(cylZ(.03, .05, 1.8, 6), '#8d8f8c', { p: [.2, -.1, -8.1] }).add(cyl(.02, .03, .9, 5), '#8d8f8c', { p: [0, 1.3, 3] });
    return finish(k, [[1.45, -.05, 5.2, .5], [-1.45, -.05, 5.2, .5]], [[2.5, -.3, -3], [-2.5, -.3, -3]], '#59c8ff');
  },
  dart() {
    const k = new Kit(.12, 1), H = '#8f908a', H2 = '#3d4246', A = '#9c3b26'; mech(k, { w: .95, y: .1, z0: -.6, z1: 4.6 }); k.add(box(.8, .4, 2), '#34383a', { p: [0, .75, 1.6] });
    k.add(loft([[-9, .06, .06, 0], [-5.5, .42, .34, 0], [-1, .78, .6, .05], [3, .95, .7, .05], [5.4, .75, .6, .05]]), H);
    k.add(loft([[-4.8, .1, .06, .34], [-3.4, .34, .34, .46], [-1.6, .38, .4, .62], [.8, .14, .14, .7]]), GLASS);
    k.add(slab([.8, 0, -2.6, 4.4, .16], [4.3, -.2, 3.6, 5.2, .04]), H2, { mirror: true });
    k.add(slab([.8, .02, -2.7, -1.9, .18], [4.3, -.18, 3.4, 3.9, .07]), A, { mirror: true });
    k.add(slab([.5, 0, -5.6, -4.4, .07], [1.9, .1, -4.2, -3.6, .03]), H2, { mirror: true });
    k.add(slab([0, .5, 1.6, 5, .12], [0, 2.7, 4.6, 5.9, .05], true), H);
    k.add(slab([0, 2, 3.6, 5.6, .13], [0, 2.75, 4.7, 5.95, .07], true), A);
    k.add(cylZ(.08, .1, 3), GUN, { p: [1.1, -.25, -2.6], mirror: true });
    k.add(box(.8, .06, .08), H2, { p: [0, .98, -2.4] }).add(box(.34, .34, 3), H2, { p: [.95, .3, 1.6], mirror: true }).add(box(1.1, .05, .5), A, { p: [2.4, -.08, 4.5], r: [.1, .18, -.05], mirror: true }).add(box(.14, .1, .5), '#ff4a30', { p: [4.28, -.18, 4.4], glow: true }).add(box(.14, .1, .5), '#3cff8a', { p: [-4.28, -.18, 4.4], glow: true }).add(cylZ(.02, .05, 2.4, 6), '#8d8f8c', { p: [0, 0, -10] }); for (let i = 0; i < 4; i++) k.add(box(.9, .06, .12), '#141618', { p: [0, .98, 2 + i * .4] });
    return finish(k, [[0, .05, 5.4, .72]], [[1.1, -.25, -4.2], [-1.1, -.25, -4.2]], '#7af0ea');
  },
  anvil() {
    const k = new Kit(.12, 1), H = '#555849', H2 = '#3a3c36', A = '#b98a2b'; mech(k, { w: 1.85, y: .4, z0: -2, z1: 4 }); k.add(box(2.4, .8, 3.4), '#313431', { p: [0, 1.4, 2] }).add(cylZ(.32, .4, 5), '#2a2c2c', { p: [0, 1.95, -.6] }).add(box(1.2, 1.4, 2.4), '#313431', { p: [2.6, .9, 2.2], mirror: true });
    k.add(loft([[-6.4, .8, .5, -.2], [-4.6, 1.4, .95, 0], [0, 1.8, 1.25, .1], [4.4, 1.7, 1.1, .1], [6, 1.2, .8, .1]]), H);
    k.add(loft([[-5.2, .5, .1, .7], [-4, .75, .55, .85], [-2.2, .8, .6, 1.12], [-.6, .5, .2, 1.3]]), GLASS);
    k.add(slab([1.7, .1, -2.4, 3.6, .38], [6.8, -.3, .2, 3.2, .2]), H, { mirror: true });
    k.add(loft([[-2.8, .5, .5, 0], [-1, .95, .95, 0], [4, .95, .95, 0], [5.6, .75, .75, 0]]), H2, { p: [4.1, 0, .4], mirror: true });
    k.add(box(1.92, .2, .9), A, { p: [4.1, .95, 1.6], mirror: true });
    k.add(box(.9, .5, 3.4), H2, { p: [6.6, -.55, 1.4], mirror: true });
    k.add(slab([1.2, 1, 2.6, 5.8, .16], [1.9, 2.7, 4.4, 6.2, .1], true), H, { mirror: true });
    k.add(cylZ(.16, .2, 3.4), GUN, { p: [1.6, -.7, -5], mirror: true });
    k.add(cylZ(.14, .18, 3), GUN, { p: [2.7, -.35, -3], mirror: true });
    k.add(box(.74, .62, 2.8), H2, { p: [1.42, -.62, -3.4], mirror: true }).add(box(.66, .56, 2.2), H2, { p: [2.55, -.3, -1.5], mirror: true });
    for (const x of [6.35, 6.85]) k.add(cylZ(.18, .18, .4), '#c7502c', { p: [x, -.55, -.4], mirror: true });
    for (let i = 0; i < 6; i++) k.add(box(1.1, .08, .2), '#141618', { p: [4.1, 1.02, -.4 + i * .34], mirror: true }); k.add(box(.2, .7, .2), H2, { p: [.8, 1.55, -3.2], mirror: true }).add(box(1.7, .1, .14), H2, { p: [0, 1.62, -2.4] }).add(cylZ(.28, .28, 1), '#17191a', { p: [0, 1.95, -3.4] }).add(box(2.2, .24, .8), A, { p: [0, -1.1, -4], r: [.3, 0, 0] });
    for (const x of [5.4, 6]) for (const z of [0, 1.1]) k.add(cylZ(.16, .16, 1), '#b8b4a6', { p: [x, .2, z + .6], mirror: true }); k.add(box(.2, .14, .6), '#ff4a30', { p: [6.84, -.2, 1.6], glow: true }).add(box(.2, .14, .6), '#3cff8a', { p: [-6.84, -.2, 1.6], glow: true });
    return finish(k, [[4.1, 0, 6, .75], [-4.1, 0, 6, .75], [0, .1, 6, .7]], [[1.6, -.7, -6.6], [-1.6, -.7, -6.6], [2.7, -.35, -4.6], [-2.7, -.35, -4.6]], '#ffab52');
  },
  wraith() {
    const k = new Kit(.12, 1), H = '#33363a', H2 = '#222427', A = '#c8d4da'; mech(k, { w: 1.7, y: .1, z0: -1, z1: 3.6, a: '#c8d4da' });
    k.add(loft([[-7, .1, .06, 0], [-3.6, 1.1, .5, .05], [1, 1.9, .72, .1], [4.4, 1.5, .4, .1]], 6), H);
    k.add(loft([[-4.2, .12, .06, .4], [-2.8, .45, .32, .5], [-.8, .4, .3, .74]], 6), '#15191c');
    k.add(slab([1.2, .05, -4, 3.4, .3], [7.4, -.1, 3.8, 5, .04]), H, { mirror: true });
    k.add(slab([1.32, .05, 2.4, 6.05, .22], [4.4, -.02, 3.2, 4.4, .04]), H2, { mirror: true });
    k.add(slab([1.4, .4, 2, 4.8, .1], [3, 1.9, 4.4, 5.6, .04], true), H2, { mirror: true });
    k.add(slab([1.4, .1, -3.9, -3.7, .3], [7.4, -.08, 3.7, 3.85, .05]), A, { mirror: true, glow: true });
    k.add(box(2, .3, .12), A, { p: [0, .1, 4.42], glow: true });
    k.add(cylZ(.1, .12, 1.6), GUN, { p: [1.5, -.35, -3], mirror: true });
    for (let i = 0; i < 6; i++) k.add(box(.7, .05, .16), '#0e1012', { p: [1.1, .75 - i * .03, .4 + i * .42], r: [0, 0, -.2], mirror: true }); k.add(box(.05, .06, 3), A, { p: [.62, .72, -1], glow: true, mirror: true }).add(slab([2.4, .16, .4, 2.6, .12], [5.4, .02, 2.8, 3.8, .05]), H2, { mirror: true });
    return finish(k, [[.7, .1, 4.5, .5], [-.7, .1, 4.5, .5]], [[1.5, -.35, -4], [-1.5, -.35, -4]], '#dfeaf0');
  },
  scout() {
    const k = new Kit(.12, 1), H = '#6b5a4c', H2 = DARK, A = '#ff3b2a';
    k.add(loft([[-4.6, .3, .25, 0], [-2.6, .9, .75, 0], [1.4, 1, .85, 0], [3.6, .6, .5, 0]], 6), H);
    k.add(box(1.1, .24, .5), A, { p: [0, .3, -3.4], glow: true });
    k.add(slab([.8, 0, -.6, 2.6, .2], [3.4, 1.4, -2.4, -.2, .08]), H2, { mirror: true });
    k.add(slab([.8, 0, -.2, 2.6, .2], [2.8, -1.5, -1, 1, .08]), H2, { mirror: true });
    k.add(cylZ(.18, .26, 1.6), GUN, { p: [0, -.75, -3], }).add(box(.5, .5, 1.6), H2, { p: [1, .1, 1.2], mirror: true }).add(cyl(.03, .05, 1.4, 5), GUN, { p: [.3, 1.4, 1] }).add(box(.1, .1, .9), A, { p: [3.42, 1.5, -1.2], glow: true, mirror: true });
    mech(k, { w: .95, y: 0, z0: -1.4, z1: 3, a: A }); k.add(box(.7, .5, 1.9), H2, { p: [0, .86, 1] }).add(box(.5, .1, 1.2), '#8a7460', { p: [0, 1.14, 1] }).add(cylZ(.34, .4, .5, 10), '#17181a', { p: [0, -.12, -4.5] }).add(cylZ(.2, .2, .1, 10), A, { p: [0, -.12, -4.8], glow: true }).add(slab([.2, .7, 1.4, 3.4, .1], [.7, 1.9, 3, 4, .04], true), H, { mirror: true }).add(cylZ(.1, .13, 1.8, 6), GUN, { p: [3.4, 1.4, -2], mirror: true });
    return finish(k, [[0, 0, 3.6, .6]], [[3.4, 1.4, -2.6], [-3.4, 1.4, -2.6]], '#ff6a3a');
  },
  fighter() {
    const k = new Kit(.12, 1), H = '#5d3630', H2 = '#2a2b30', A = '#ff3322';
    k.add(loft([[-6, .15, .12, -.1], [-3.6, .8, .55, 0], [.4, 1.2, .85, .1], [4.2, 1, .7, .1]], 6), H);
    k.add(box(.9, .16, 1.4), A, { p: [0, .72, -2.5], r: [.14, 0, 0], glow: true });
    k.add(slab([1, 0, .2, 4, .24], [5.6, .2, -3.6, -1.4, .06]), H2, { mirror: true });
    k.add(slab([4, .15, -2.6, -1.9, .16], [5.62, .22, -3.7, -3, .1]), A, { mirror: true });
    k.add(slab([.7, .5, 1.6, 4.4, .12], [1.5, 2.4, 4, 5.2, .05], true), H2, { mirror: true });
    k.add(loft([[-1, .4, .4, 0], [2, .6, .6, 0], [4.6, .5, .5, 0]], 6), H2, { p: [1.4, -.2, 0], mirror: true });
    k.add(cylZ(.1, .12, 2.6), GUN, { p: [2.2, 0, -1.8], mirror: true });
    k.add(box(.5, .4, 2.6), H2, { p: [0, 1, 1.6] }).add(slab([1, -.3, 1, 3.6, .14], [2.6, -1.6, 2.6, 4, .05], true), H2, { mirror: true }).add(box(.1, .08, 1.4), A, { p: [1.9, .1, 1.8], glow: true, mirror: true, sit: [1, 0, 0] }); for (let i = 0; i < 4; i++) k.add(box(.46, .3, .1), '#121314', { p: [1.4, .3, .6 + i * .5], mirror: true });
    return finish(k, [[1.4, -.2, 4.6, .48], [-1.4, -.2, 4.6, .48]], [[2.2, 0, -3.2], [-2.2, 0, -3.2]], '#ff7a3a');
  },
  warden() {
    const k = new Kit(.1, 1), H = '#1b1a1f', H2 = '#40131a', A = '#ff3b5c'; k.add(loft([[-11, .2, .16, 0], [-6, 1.2, .8, 0], [0, 2, 1.3, .1], [7, 1.6, 1.1, .1]], 6), H).add(box(1.3, .24, 2.6), A, { p: [0, 1.05, -4.4], r: [.12, 0, 0], glow: true });
    k.add(slab([1.6, 0, -2, 6, .4], [9, 1.6, -7, -3, .16]), H2, { mirror: true }).add(slab([9, 1.6, -7, -3, .16], [6.4, .6, -14, -12.6, .05]), H, { mirror: true }).add(slab([1.2, .6, 2, 7, .2], [4.6, 5, 7, 9.4, .06], true), H, { mirror: true }).add(slab([1.2, -.6, 2, 7, .2], [4, -3.6, 6.6, 8.8, .06], true), H, { mirror: true });
    k.add(slab([8.4, 1.5, -7, -5.6, .2], [6.4, .62, -14.1, -13.3, .08]), A, { mirror: true, glow: true }).add(cylZ(.9, .8, 8), H2, { p: [2.2, -.1, 4], mirror: true }).add(box(2, .6, 2.6), H2, { p: [2, -.75, -2.8], mirror: true }).add(cylZ(.3, .36, 5), GUN, { p: [2.8, -1, -4], mirror: true }); return finish(k, [[2.2, -.1, 8.2, .85], [-2.2, -.1, 8.2, .85]], [[2.8, -1, -6.6], [-2.8, -1, -6.6]], '#ff5a7a');
  },
  ace() {
    const k = new Kit(.12, 1), H = '#1c1c20', H2 = '#3a1114', A = '#ffc23d';
    k.add(loft([[-8, .1, .08, 0], [-4.4, .8, .5, 0], [0, 1.25, .8, .1], [4.8, 1.05, .7, .1]], 6), H);
    k.add(box(.8, .16, 1.7), A, { p: [0, .66, -3.2], r: [.12, 0, 0], glow: true });
    k.add(slab([1, 0, -1, 4.4, .26], [7, -.5, -4, -2.2, .06]), H2, { mirror: true });
    k.add(slab([5, -.3, -2.8, -2.1, .17], [7.04, -.52, -4.1, -3.3, .1]), A, { mirror: true });
    k.add(slab([.8, .5, 1.6, 5, .14], [2.2, 3.1, 4.8, 6.2, .05], true), H, { mirror: true });
    k.add(slab([.8, -.4, 2, 5, .14], [2, -1.9, 4.6, 5.8, .05], true), H, { mirror: true });
    k.add(cylZ(.55, .5, 5), H2, { p: [1.3, -.1, 2.6], mirror: true });
    k.add(box(.6, .5, 3), H2, { p: [0, 1, 2] }).add(box(.08, .08, 3), A, { p: [1.3, .35, 0], glow: true, mirror: true }).add(cylZ(.2, .26, 3), GUN, { p: [1.6, -.7, -2], mirror: true }).add(box(.16, .62, 1.7), H, { p: [1.55, -.38, -.9], mirror: true }).add(slab([.5, 0, -5.4, -4, .12], [3, .5, -5.2, -4.4, .04]), H2, { mirror: true });
    k.add(cylZ(.14, .18, 3), GUN, { p: [2.6, -.1, -1.1], mirror: true }); return finish(k, [[1.3, -.1, 5.1, .5], [-1.3, -.1, 5.1, .5]], [[2.6, -.1, -2.6], [-2.6, -.1, -2.6]], '#ffce55');
  },
};
export const buildShip = id => light(cached(id, BUILD[id]));
export function light(g) {
  g.userData.flames = [];
  for (const [x, y, z, r] of g.userData.engines) {
    const f = new THREE.Mesh(flameGeo, flameMat(g.userData.flame)); f.position.set(x, y, z); f.userData.r = r; g.add(f);
    const s = glowSprite(g.userData.flame, r * 5, .8); s.position.set(x, y, z + .3); g.add(s);
    g.userData.flames.push(f);
  }
  setThrust(g, .6); return g;
}
export function setThrust(g, t) {
  for (const f of g.userData.flames) { const r = f.userData.r; f.scale.set(r * .85, r * .85, r * (2 + t * 9) * (.88 + Math.random() * .24)); }
}

/* ---------- allied base and fleet ---------- */
export function buildStation() {
  return cached('station', () => {
    const k = new Kit(.012, 2), r = rng(21), H = '#6b6c68', H2 = '#464846', D = '#2a2b2b', A = '#b9782f', L = '#ffe2a8', R = 330;
    k.add(cyl(46, 46, 420, 12), H, { hull: true }).add(cyl(74, 60, 70, 12), H2, { p: [0, 130, 0], hull: true }).add(cyl(60, 78, 60, 12), H2, { p: [0, -110, 0], hull: true }).add(cyl(30, 46, 60, 12), D, { p: [0, 238, 0] }).add(cyl(46, 14, 120, 12), D, { p: [0, -268, 0] }).add(cyl(3, 5, 170, 6), D, { p: [0, 340, 0] }).add(cyl(2, 3, 120, 6), D, { p: [16, 310, 8] });
    for (let i = 0; i < 24; i++) { // habitat ring
      const a = i / 24 * Math.PI * 2, p = [Math.cos(a) * R, 0, Math.sin(a) * R], q = [0, -a + Math.PI / 2, 0]; k.add(box(92, 58, 66), i % 4 ? H : H2, { p, r: q }).add(box(96, 14, 74), D, { p: [p[0], i % 2 ? 26 : -26, p[2]], r: q });
      for (const y of [-10, 2, 12]) if (r() > .25) k.add(box(20 + r() * 52, 3, 1), L, { p: [Math.cos(a) * (R + 33.6), y, Math.sin(a) * (R + 33.6)], r: q, glow: true });
      if (i % 6 === 0) k.add(box(30, 26, R - 60), H2, { p: [Math.cos(a) * R / 2, 0, Math.sin(a) * R / 2], r: q }).add(box(6, 4, R - 80), A, { p: [Math.cos(a) * R / 2, 15, Math.sin(a) * R / 2], r: q });
    }
    for (const s of [-1, 1]) { // docking arms
      k.add(box(620, 30, 44), H2, { p: [s * 640, -60, 0] }).add(box(44, 60, 260), H, { p: [s * 940, -60, 0] }).add(box(310, 44, 30), H2, { p: [s * 200, -90, 0] });
      for (let i = 0; i < 7; i++) k.add(box(5, 5, 5), '#7fe0ff', { p: [s * (400 + i * 85), -42, 0], glow: true }).add(box(24, 46 + r() * 30, 60), i % 2 ? D : H, { p: [s * (390 + i * 80), -78, 0] });
      k.add(box(8, 8, 8), '#ff3a24', { p: [s * 940, -27, 128], glow: true }).add(box(8, 8, 8), '#ff3a24', { p: [s * 940, -27, -128], glow: true });
      k.add(box(210, 4, 120), '#1d2c3a', { p: [s * 170, 262, 0] }).add(box(260, 9, 9), D, { p: [s * 132, 258, 0] }); for (let i = 0; i < 5; i++) k.add(box(3, 5, 118), D, { p: [s * (82 + i * 44), 261, 0] });
    }
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, y = -190 + r() * 380; k.add(box(9, 2.4, 1.4), L, { p: [Math.cos(a) * 45.4, y, Math.sin(a) * 45.4], r: [0, -a + Math.PI / 2, 0], glow: true, sit: [Math.cos(a), 0, Math.sin(a)], sink: .3 }); }
    return k.build();
  });
}
let frig = null; export const setFrigate = f => { frig = f; };
export function buildFrigate(v = 0) {
  const g = cached('frigate' + v, () => {
    if (v && frig) return frig(v);
    const k = new Kit(.04, 2), H = '#686a66', H2 = '#454746', D = '#2a2b2b', L = '#ffe2a8';
    k.add(loft([[-74, 3, 3, 0], [-50, 8, 7, 0], [10, 12, 10, 0], [52, 10, 8, 0]]), H).add(loft([[-14, 5, 4, 0], [2, 7, 7, 0], [22, 6, 5, 0]]), H2, { p: [0, 14, 14] }).add(box(9, 1, .6), L, { p: [0, 17, 1], glow: true }).add(cyl(.5, .8, 16, 6), D, { p: [0, 27, 20] });
    k.add(loft([[-26, 3, 3, 0], [0, 6, 6, 0], [44, 5, 5, 0]]), H2, { p: [16, -2, 14], mirror: true }).add(box(12, 3, 26), D, { p: [10, -1, 16], mirror: true });
    for (const z of [-44, -24]) k.add(cyl(3, 3.6, 3, 8), D, { p: [0, 10, z] }).add(cylZ(.5, .6, 13), GUN, { p: [1, 11.6, z - 8], mirror: true });
    for (let i = 0; i < 9; i++) k.add(box(.5, .8, 3), L, { p: [11.8, 1, -30 + i * 5], mirror: true, glow: true, sit: [1, 0, 0] });
    k.add(box(1.4, .4, 60), '#b9782f', { p: [0, 10.2, -14] });
    const r = rng(64); for (let i = 0; i < 46; i++) { const z = -46 + r() * 92, x = 3.4 + r() * 5; k.add(box(1.4 + r() * 3, 2.4 + r() * 2, 2 + r() * 5), r() > .5 ? H2 : D, { p: [x, 9.7, z], mirror: r() > .3, sit: [0, 1, 0], sink: .45 }); }
    for (let i = 0; i < 5; i++) for (const x of [2.2, 5]) k.add(box(2.2, 2.6, 2.6), i % 2 ? '#8a3a28' : '#55585a', { p: [x, 9.9, -14 + i * 3.4], mirror: true, sit: [0, 1, 0], sink: .3 }); // launch cells
    k.add(slab([8, -1, -48, -30, 1.6], [20, -5, -36, -28, .4]), H2, { mirror: true }).add(slab([0, -7, -20, 30, 2], [0, -20, 6, 30, .6], true), H2).add(slab([4, 6, 34, 54, 1.4], [11, 21, 46, 58, .4], true), H, { mirror: true }); // canards, keel, tail fins
    k.add(loft([[-6, 3.6, 2, 0], [2, 5, 3, 0], [9, 4, 2.4, 0]], 6), H, { p: [0, 22, 16] }).add(box(7, .8, .5), L, { p: [0, 22.6, 9.6], glow: true }).add(box(9, .6, 1.2), D, { p: [0, 31, 20] }).add(box(6, .5, 1), D, { p: [0, 34, 20] }).add(new THREE.SphereGeometry(1.7, 10, 7), '#8d8f88', { p: [4.4, 25, 22], mirror: true });
    for (let i = 0; i < 6; i++) k.add(box(.8, 9, 3.2), D, { p: [21.4, -2, -2 + i * 7], mirror: true, sit: [1, 0, 0], sink: .55 }); k.add(box(.5, 1, 34), '#59c8ff', { p: [21.8, 2.2, 18], glow: true, mirror: true }).add(cyl(2, 2.4, 2, 8), D, { p: [0, -11, -10] }).add(cylZ(.5, .6, 12), GUN, { p: [.9, -12, -17], mirror: true }).add(cyl(1.6, 2.2, 4, 8), D, { p: [16, 4, 26], mirror: true }).add(cylZ(.35, .4, 8), GUN, { p: [16.4, 5.4, 22], mirror: true });
    const o = k.build(); o.userData.engines = [[16, -2, 58, 4], [-16, -2, 58, 4], [0, 0, 52, 5]]; return o;
  });
  g.userData.flames = []; for (const [x, y, z, r] of g.userData.engines) { const f = new THREE.Mesh(flameGeo, flameMat('#59c8ff')); f.position.set(x, y, z); f.scale.set(r, r, r * 3.4); f.userData.r = r; g.userData.flames.push(f); g.add(f); const s = glowSprite('#59c8ff', r * 6, .7); s.position.set(x, y, z + 2); g.add(s); f.userData.glow = s; }
  return g;
}

/* ---------- ground targets ---------- */
const EH = '#6a5650', ED = '#34302f', ER = '#ff3a24';
export function buildTurret() {
  return cached('turret', () => {
    const q = new Kit(.1); for (let i = 0; i < 8; i++) { const a = i * .785 + .39; q.add(box(1.4, 3.4, 3), i % 2 ? EH : '#8a6a2a', { p: [Math.cos(a) * 7, 1.8, Math.sin(a) * 7], r: [0, -a, .16] }); } q.add(cylZ(.4, .4, 9, 6), '#6a4a30', { p: [0, .8, 8] }).add(box(3, 2.6, 2.6), ED, { p: [0, 1.4, 12.4] }).add(box(2, .5, .2), ER, { p: [0, 2, 13.8], glow: true });
    const b = q.add(cyl(6, 8, 4, 8), ED, { p: [0, 2, 0] }).add(cyl(4, 5, 3, 8), EH, { p: [0, 5.4, 0] }).build();
    const h = new Kit(.1).add(loft([[-4, 2, 1.4, 0], [0, 3.6, 2.3, 0], [4, 2.6, 1.8, 0]]), EH).add(cylZ(.5, .65, 10), GUN, { p: [1.9, .2, -7], mirror: true }).add(box(1.6, .6, .5), ER, { p: [0, .3, -4.05], glow: true }).add(box(.7, 4, 6), ED, { p: [4, 0, 0], r: [0, 0, .12], mirror: true }).add(cylZ(.95, .95, 2.4), ED, { p: [1.9, .2, -4.6], mirror: true }).add(cylZ(.8, .8, 1), '#17181a', { p: [1.9, .2, -11.6], mirror: true }).add(box(1.4, 1.4, 3), '#8a6a2a', { p: [0, 2.6, 1.4] }).build();
    h.position.y = 9; h.name = 'head'; h.rotation.order = 'YXZ'; const g = new THREE.Group(); g.add(b, h); return g;
  });
}
// What a gun stands on, one unit wide and deep: poured into the slope on the ground, a bracketed corbel on a roof. It stays when the gun is gone.
export const buildFooting = roof => cached('footing' + roof, () => { const k = new Kit(1.2); k.add(cyl(1, roof ? .5 : 1.2, 1, 12), '#35322f', { p: [0, -.48, 0] }).add(cyl(1.04, 1.04, .09, 12), '#4c4844', { p: [0, -.05, 0] }); for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(box(.12, .5, .16), '#5e4a3a', { p: [Math.cos(a) * 1.01, -.3, Math.sin(a) * 1.01], r: [0, -a, 0] }); } return k.build(); });
export function buildSam() {
  return cached('sam', () => {
    const q = new Kit(.1); for (const x of [-1, 1]) for (const z of [-1, 1]) q.add(box(4, 1.4, 4), '#8a6a2a', { p: [x * 7, .7, z * 7], r: [0, .785, 0] }).add(cyl(.5, .5, 5, 6), '#8d8f8c', { p: [x * 2.6, 5, z * 2.6], r: [z * .3, 0, -x * .3] }); const b = q.add(box(12, 3, 12), ED, { p: [0, 1.5, 0] }).add(cyl(3, 4, 4, 8), EH, { p: [0, 5, 0] }).build();
    const k = new Kit(.1).add(box(9, 4.6, 9), EH).add(box(9.6, .7, 9.6), ED, { p: [0, 2.5, 0] }).add(box(9.6, .7, 9.6), ED, { p: [0, -2.5, 0] }).add(box(.6, 5, .6), '#8a6a2a', { p: [4.7, 0, -4.4], mirror: true }).add(box(1.6, 2.6, 6), ED, { p: [5.2, 0, .6], mirror: true }).add(cylZ(.7, .7, 3, 8), '#6a4a30', { p: [2.6, 0, 5.6], mirror: true }).add(box(3, 1.6, 2), ED, { p: [0, 3.5, 1.6] }).add(cylZ(.9, .7, .8, 8), '#9a968c', { p: [0, 3.7, .2] }); for (const x of [-3, 0, 3]) for (const y of [-1.1, 1.1]) k.add(cylZ(1.15, 1.15, .7, 10), '#17181a', { p: [x, y, -4.35] }); for (const x of [-3, 0, 3]) for (const y of [-1.1, 1.1]) k.add(cylZ(.8, .8, .8), ER, { p: [x, y, -4.6], glow: true });
    const h = k.build(); h.position.y = 9.4; h.name = 'head'; h.rotation.order = 'YXZ'; const g = new THREE.Group(); g.add(b, h); return g;
  });
}
export function buildGen() {
  return cached('gen', () => {
    const k = new Kit(.08); for (let i = 0; i < 5; i++) k.add(new THREE.TorusGeometry(5.6 - i * .3, .7, 5, 12), i % 2 ? '#8a5a34' : ED, { p: [0, 8 + i * 3.4, 0], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) { const a = i * 2.094; k.add(box(8, 5, 5), EH, { p: [Math.cos(a) * 12, 2.5, Math.sin(a) * 12], r: [0, -a, 0] }).add(cyl(.7, .7, 14, 6), '#6a4a30', { p: [Math.cos(a) * 8, 7, Math.sin(a) * 8], r: [Math.sin(a) * .5, 0, -Math.cos(a) * .5] }); }
    k.add(cyl(9, 12, 5, 8), ED, { p: [0, 2.5, 0] }).add(cyl(3.4, 5, 20, 8), EH, { p: [0, 14, 0] });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; k.add(box(1.6, 24, 1.6), ED, { p: [Math.cos(a) * 7, 16, Math.sin(a) * 7], r: [Math.sin(a) * -.12, 0, Math.cos(a) * .12] }); }
    k.add(new THREE.IcosahedronGeometry(5, 1), '#74b8ff', { p: [0, 29, 0], glow: true }).add(new THREE.TorusGeometry(7.5, .8, 6, 14), EH, { p: [0, 29, 0], r: [Math.PI / 2, 0, 0] }).add(box(15.4, .9, .9), ED, { p: [0, 29, 0] }).add(box(.9, .9, 15.4), ED, { p: [0, 29, 0] });
    const g = k.build(), s = glowSprite('#4a90ff', 40, .7); { const q = new Kit(.1).add(new THREE.TorusGeometry(10, .7, 5, 18), '#8a8c8a', { r: [1.2, 0, 0] }).add(new THREE.TorusGeometry(11.4, .5, 5, 18), '#74b8ff', { r: [.4, .6, 0], glow: true }).build(); q.name = 'spin'; q.position.y = 29; g.add(q); } s.position.y = 29; g.add(s); return g;
  });
}
export function buildDepot() {
  return cached('depot', () => {
    const k = new Kit(.08);
    k.add(box(24, 1.4, 20), ED, { p: [0, .7, 0] });
    for (const x of [-6, 6]) k.add(cyl(5, 5, 9, 12), '#8a7a58', { p: [x, 5.8, -3] }).add(cyl(5.1, 5.1, 1, 12), ER, { p: [x, 7, -3] });
    for (const x of [-6, 6]) { k.add(cyl(3.4, 5, 1.6, 12), '#6f6248', { p: [x, 11, -3] }).add(cyl(.9, .9, 1.4, 8), ED, { p: [x, 12.4, -3] }).add(cyl(5.3, 5.3, .5, 12), ED, { p: [x, 2.4, -3] }).add(cyl(5.3, 5.3, .5, 12), ED, { p: [x, 9.8, -3] }); for (let i = 0; i < 6; i++) k.add(box(1.4, .2, .2), '#b9b6ac', { p: [x, 2.6 + i * 1.3, 2.06] }); } k.add(cyl(.6, .6, 12, 6), '#7a5a3c', { p: [0, 12.4, -3], r: [0, 0, 1.571] }).add(cyl(.5, .5, 8, 6), '#7a5a3c', { p: [0, 8.6, -3] }).add(box(3, 3, 3), EH, { p: [0, 2.8, -3] }).add(box(.5, 2.6, 20), ED, { p: [11.8, 2, 0], mirror: true }); for (let i = 0; i < 5; i++) k.add(cyl(.9, .9, 2.4, 8), i % 2 ? '#7a3a28' : '#4f5a45', { p: [-1 + (i % 3) * 2, 2.6, 5.4 + (i / 3 | 0) * 2.2] }); k.add(box(8, 5, 5), '#6b5a34', { p: [-6, 3.8, 6] }).add(box(8, 5, 5), '#4f5a45', { p: [5, 3.8, 6] }).add(box(1, 1, 1), '#ffd25c', { p: [0, 1.8, 9], glow: true });
    return k.build();
  });
}
export function buildCore() {
  return cached('core', () => {
    const k = new Kit(.05).add(cyl(26, 32, 8, 8), ED, { p: [0, 4, 0] }).add(cyl(15, 22, 16, 8), EH, { p: [0, 16, 0] }).add(cyl(8, 8, 30, 8), '#ff6a35', { p: [0, 34, 0], glow: true }).add(cyl(13, 11, 6, 8), ED, { p: [0, 50, 0] });
    for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; k.add(box(2.4, 32, 2.4), ED, { p: [Math.cos(a) * 11, 35, Math.sin(a) * 11] }); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.add(box(9, 11, 18), EH, { p: [Math.cos(a) * 28, 5.5, Math.sin(a) * 28], r: [0, -a + Math.PI / 2, 0] }); }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.add(cyl(1.6, 1.6, 34, 7), '#6a4a30', { p: [Math.cos(a) * 21, 15, Math.sin(a) * 21], r: [Math.sin(a) * .5, 0, -Math.cos(a) * .5] }).add(box(4, 2, .6), WARM, { p: [Math.cos(a) * (i % 2 ? 29 : 37), i % 2 ? 4 : 5, Math.sin(a) * (i % 2 ? 29 : 37)], r: [0, -a + Math.PI / 2, 0], glow: true }); } k.add(cyl(9, 13, 8, 8), EH, { p: [0, 57, 0] }).add(cyl(.8, 1.4, 34, 6), ED, { p: [0, 76, 0] }).add(box(2, 2, 2), ER, { p: [0, 94, 0], glow: true });
    const g = k.build(), s = glowSprite('#ff5a28', 90, .7); { const q = new Kit(.06); for (let i = 0; i < 6; i++) { const a = i * 1.047; q.add(box(9, 5, 3), i % 2 ? EH : '#8a5a34', { p: [Math.cos(a) * 17, 0, Math.sin(a) * 17], r: [0, -a + Math.PI / 2, 0] }); } q.add(new THREE.TorusGeometry(17, 1, 5, 20), ED, { r: [Math.PI / 2, 0, 0] }); const o = q.build(); o.position.y = 38; o.name = 'spin'; g.add(o); } s.position.y = 36; g.add(s); return g;
  });
}
export const domeMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, hit: { value: 0 } },
  vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'varying vec3 n,v,p;uniform float t,hit;void main(){float f=pow(1.-abs(dot(n,v)),2.);float b=smoothstep(.9,1.,sin(p.y*.35-t*3.));gl_FragColor=vec4(vec3(.25,.55,1.)*(f*.8+b*.12+.05+hit*.5),1.);}',
});
// City-sized industry that looms over a base. All ~1 unit = 1 m; tower tops out near 520, stack near 430.
const M1 = '#4c4844', M2 = '#35322f', M3 = '#5e4a3a', WARM = '#ffb45c';
export function buildMega(kind) {
  return cached('mega' + kind, () => {
    const k = new Kit(.012), r = rng(kind.length * 13);
    if (kind === 'tower') {
      k.add(box(104, 60, 104), M2, { p: [0, 30, 0] }).add(box(62, 420, 62), M1, { p: [0, 210, 0], hull: true });
      for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(box(12, 480, 12), M2, { p: [x * 38, 240, z * 38] });
      for (let i = 0; i < 9; i++) k.add(box(90, 6, 90), i % 3 ? M2 : M3, { p: [0, 70 + i * 46, 0] });
      for (let i = 0; i < 26; i++) { const s = r() * 4 | 0, w = 10 + r() * 22, o = (r() - .5) * 40, y = 80 + r() * 330; k.add(box(w, 12 + r() * 30, 16), r() > .5 ? M2 : M3, { p: s < 2 ? [o, y, s ? 36 : -36] : [s === 2 ? 36 : -36, y, o], r: [0, s < 2 ? 0 : Math.PI / 2, 0], hull: true }); }
      for (let i = 0; i < 44; i++) { const s = r() * 4 | 0, o = (r() - .5) * 54, y = 70 + r() * 350; k.add(box(5 + r() * 9, 1.6, 1.6), WARM, { p: [s < 2 ? o : 0, y, s < 2 ? 0 : o], r: [0, s < 2 ? 0 : Math.PI / 2, 0], glow: true, sit: [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]][s], sink: .5 }); }
      k.add(box(170, 14, 20), M2, { p: [48, 447, 0] }).add(box(5, 90, 5), M2, { p: [118, 400, 0] }).add(box(24, 14, 24), M3, { p: [118, 350, 0] }).add(box(5, 70, 5), M2, { p: [-16, 480, 0] }).add(box(4, 4, 4), '#ff3a24', { p: [-16, 516, 0], glow: true }).add(box(4, 4, 4), '#ff3a24', { p: [132, 455, 0], glow: true });
    } else if (kind === 'stack') {
      k.add(box(108, 46, 96), M2, { p: [0, 23, 0] });
      for (const [x, z, h] of [[-26, -16, 420], [24, -20, 340], [2, 26, 380]]) { k.add(cyl(14, 22, h, 10), M1, { p: [x, h / 2, z] }); for (let y = 80; y < h; y += 70) k.add(cyl(21, 21, 6, 10), M3, { p: [x, y, z] }); k.add(cyl(16, 15, 12, 10), M2, { p: [x, h, z] }).add(cyl(12, 12, 1, 10), '#ff7a2a', { p: [x, h + 6.2, z], glow: true }).add(box(3, 3, 3), '#ff3a24', { p: [x + 17, h, z], glow: true }); }
      for (let i = 0; i < 6; i++) k.add(cyl(4, 4, 90, 7), M3, { p: [-40 + i * 16, 52 + (i % 3) * 14, 0], r: [Math.PI / 2, 0, 0] });
    } else { // gate: a kilometre-wide gantry seen on the horizon
      for (const x of [-1, 1]) k.add(box(120, 1500, 160), M2, { p: [x * 620, 750, 0] }).add(box(170, 180, 220), M1, { p: [x * 620, 90, 0] }).add(box(60, 1300, 60), M3, { p: [x * 520, 650, 90], r: [0, 0, x * .06] });
      k.add(box(1700, 150, 210), M1, { p: [0, 1420, 0] }).add(box(1500, 40, 240), M2, { p: [0, 1310, 0] }).add(box(240, 260, 240), M2, { p: [180, 1190, 0] }).add(box(14, 520, 14), M2, { p: [180, 860, 0] });
      for (let i = 0; i < 60; i++) k.add(box(14 + r() * 26, 5, 5), WARM, { p: [(r() > .5 ? 1 : -1) * (570 + r() * 100), 196 + r() * 1080, 82], glow: true });
      for (const x of [-1, 1]) { for (let i = 0; i < 7; i++) { const y = 270 + i * 160; k.add(box(150, 16, 190), i % 2 ? M3 : M1, { p: [x * 620, y, 0] }); for (const z of [-1, 1]) k.add(box(14, 200, 10), M3, { p: [x * 620, y + 80, z * 82], r: [0, 0, (i % 2 ? 1 : -1) * .62] }); k.add(box(60, 5, 2), WARM, { p: [x * 620, y + 1, 96], glow: true }).add(box(60, 5, 2), WARM, { p: [x * 620, y + 1, -96], glow: true }); } for (const z of [-1, 1]) for (const u of [-1, 1]) k.add(cyl(9, 9, 1240, 8), '#6a4a30', { p: [x * 620 + u * 38, 720, z * 84] }); k.add(box(90, 60, 120), M2, { p: [x * 700, 210, 0] }).add(box(4, 40, 4), M2, { p: [x * 800, 1515, 0] }).add(box(10, 10, 10), '#ff3a24', { p: [x * 800, 1538, 0], glow: true }); }
      for (let i = 0; i < 15; i++) { const x = -770 + i * 110; k.add(box(26, 170, 226), i % 2 ? M3 : M2, { p: [x, 1420, 0] }).add(box(50, 5, 2), i % 5 ? WARM : '#ff3a24', { p: [x + 54, 1392, 106], glow: true }).add(box(50, 5, 2), WARM, { p: [x + 54, 1392, -106], glow: true }); } for (const z of [-60, 60]) k.add(cylZ(12, 12, 1640, 8), '#6a4a30', { p: [0, 1504, z], r: [0, Math.PI / 2, 0] });
      for (const u of [-1, 1]) for (const w of [-1, 1]) k.add(cyl(3, 3, 480, 6), M2, { p: [180 + u * 60, 850, w * 60] }); k.add(box(190, 70, 190), M1, { p: [180, 580, 0] }).add(box(210, 12, 210), M3, { p: [180, 612, 0] }).add(box(120, 8, 2), WARM, { p: [180, 580, 96], glow: true }).add(box(120, 8, 2), WARM, { p: [180, 580, -96], glow: true }).add(box(260, 14, 14), M3, { p: [180, 1062, 124] }).add(box(150, 10, 2), WARM, { p: [180, 1200, 121], glow: true }).add(box(150, 10, 2), WARM, { p: [180, 1160, 121], glow: true });
      for (const x of [-1, 1]) k.add(box(18, 460, 18), M3, { p: [x * 430, 1190, 0], r: [0, 0, x * -.8] });
    }
    return k.build();
  });
}
// Non-target scenery for a base, merged into one model. tint shifts it toward the world it stands on.
export function buildBaseScenery(seed, tint = '#6a5650') {
  const k = new Kit(.05), r = rng(seed), T = new THREE.Color(tint), mix = (c, a = .3) => '#' + new THREE.Color(c).lerp(T, a).getHexString(), P1 = mix('#4d4946'), P2 = mix('#3a3735'), P3 = mix('#5f5650'), RIM = '#24262a', at = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
  k.add(cyl(300, 334, 9, 32), mix('#3b3836'), { p: [0, -3.9, 0] }); for (let i = 0; i < 64; i++) { const a = r() * 6.28, d = 40 + r() * 230, [x, z] = at(a, d), w = 26 + r() * 26; k.add(box(w, .5, w * (.6 + r() * .6)), r() > .5 ? P2 : P1, { p: [x, .75 + r() * .15, z], r: [0, -a, 0] }); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4, [x, z] = at(a, 165), q = [0, -a + Math.PI / 2, 0]; k.add(box(15, .5, 250), RIM, { p: [x, 1, z], r: q }); for (let j = 0; j < 8; j++) { const [u, v] = at(a, 56 + j * 30); k.add(box(.8, .2, 9), '#c8a24a', { p: [u, 1.6, v], r: q }); } }
  for (let i = 0; i < 24; i++) { // perimeter wall with buttresses, walkway and lamps
    const a = i / 24 * Math.PI * 2; if (i % 6 === 1) { for (const s of [-1, 1]) { const [x, z] = at(a + s * .1, 288); k.add(box(14, 34, 14), P1, { p: [x, 17, z], r: [0, -a, 0] }).add(box(9, 3, 1), WARM, { p: [x * 1.026, 28, z * 1.026], r: [0, -a + Math.PI / 2, 0], glow: true }); } continue; }
    const [x, z] = at(a, 288), q = [0, -a + Math.PI / 2, 0]; k.add(box(75, 15, 6), P2, { p: [x, 7, z], r: q }).add(box(76, 2, 11), P1, { p: [x, 15, z], r: q }).add(box(76, 1, .6), '#8b8a84', { p: [x * 1.018, 18, z * 1.018], r: q }); for (const s of [-.09, 0, .09]) { const [u, v] = at(a + s, 294); k.add(box(6, 18, 9), P3, { p: [u, 6, v], r: [-.2, -a + Math.PI / 2, 0] }); } if (i % 2) k.add(box(2, 9, 2), RIM, { p: [x, 20, z] }).add(box(3, 2, 3), ER, { p: [x, 25, z], glow: true });
  }
  const free = []; for (let g = 0; g < 200 && free.length < 26; g++) { const a = r() * 6.28, d = 92 + r() * 172, [x, z] = at(a, d); if (Math.abs(Math.sin(2 * (a - .4))) < .22) continue; if (free.every(f => Math.hypot(f[0] - x, f[1] - z) > 36)) free.push([x, z]); }
  free.forEach(([x, z], i) => { const y = r() * 3.14, kind = i % 6, q = [0, y, 0], loc = (u, v) => [x + Math.cos(y) * u + Math.sin(y) * v, z - Math.sin(y) * u + Math.cos(y) * v];
    if (kind === 0) { k.add(new THREE.CylinderGeometry(12, 12, 34, 14, 1, false, 0, Math.PI), P1, { p: [x, 1, z], r: [0, y, Math.PI / 2] }).add(box(1.4, 9, 13), RIM, { p: [...(([u, v]) => [u, 5.5, v])(loc(0, 0))], r: q }); for (let j = -2; j <= 2; j++) { const [u, v] = loc(0, j * 7); k.add(box(26, 1, 1.6), P3, { p: [u, 13, v], r: q }); } const [u, v] = loc(0, 17); k.add(box(16, 1.2, .6), WARM, { p: [u, 9, v], r: q, glow: true }); }
    else if (kind === 1) for (const [u, v] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { const [a, b] = loc(u, v), h = 17 + r() * 9; k.add(cyl(5.6, 5.6, h, 12), P3, { p: [a, h / 2, b] }).add(cyl(2, 5.7, 3, 12), P1, { p: [a, h + 1.5, b] }).add(cyl(5.9, 5.9, .8, 12), RIM, { p: [a, h * .35, b] }).add(cyl(5.9, 5.9, .8, 12), RIM, { p: [a, h * .75, b] }); }
    else if (kind === 2) { const h = 13 + r() * 12; k.add(box(24, h, 19), P1, { p: [x, h / 2, z], r: q }).add(box(17, 5, 13), P2, { p: [x, h + 2.5, z], r: q }).add(box(26, 1.4, 21), RIM, { p: [x, h * .6, z], r: q }); for (const s of [-1, 1]) for (let j = -2; j <= 2; j++) { const [u, v] = loc(j * 4.4, s * 9.7); if (r() > .3) k.add(box(2.6, 1.6, .4), WARM, { p: [u, h * .8, v], r: q, glow: true }); k.add(box(1.2, h, 1.2), P3, { p: [u, h / 2, v], r: q }); } for (let j = 0; j < 3; j++) { const [u, v] = loc(-6 + j * 6, 0); k.add(cyl(2, 2, 2, 10), RIM, { p: [u, h + 6, v] }); } }
    else if (kind === 3) { k.add(cyl(1.6, 3.4, 26, 8), P2, { p: [x, 13, z] }).add(new THREE.SphereGeometry(10, 14, 6, 0, 6.283, 0, 1.15), P3, { p: [x, 27, z], r: [2.3, y, 0] }).add(cyl(.3, .3, 11, 5), RIM, { p: [x, 33, z], r: [.9, y, 0] }).add(box(9, 4, 9), P1, { p: [x, 2, z], r: q }); }
    else if (kind === 4) { for (const s of [-1, 1]) { const [u, v] = loc(s * 13, 0); for (const o of [-5, 5]) { const [a, b] = loc(s * 13, o); k.add(box(1.8, 34, 1.8), '#8a6a2a', { p: [a, 17, b], r: q }); } k.add(box(1.4, 1.4, 11), '#8a6a2a', { p: [u, 24, v], r: q }); } k.add(box(38, 4, 6), '#8a6a2a', { p: [x, 34, z], r: q }).add(box(5, 4, 8), RIM, { p: [x, 30, z], r: q }).add(box(.5, 14, .5), RIM, { p: [x, 21, z] }).add(box(9, 5, 5), '#6b4a34', { p: [x, 11, z], r: q }); }
    else for (let j = 0; j < 7; j++) { const [u, v] = loc(-8 + (j % 3) * 8, (j / 3 | 0) * 5 - 5), c = ['#6b4a34', '#4f5a45', '#5a5f63', '#8a6a2a'][r() * 4 | 0]; k.add(box(7.4, 4.4, 4.2), c, { p: [u, 2.8 + (j > 5 ? 4.5 : 0), v], r: [0, y + (r() - .5) * .16, 0] }); }
  });
  for (let i = 0; i < 9; i++) { // pipe runs on trestles
    const a = r() * 6.28, d = 100 + r() * 90, L = 60 + r() * 70, [x, z] = at(a, d), y = -a + (r() > .5 ? 0 : Math.PI / 2); for (const o of [-1.8, 1.8]) k.add(cylZ(1.3, 1.3, L, 8), o > 0 ? '#6a4a30' : P3, { p: [x + Math.cos(y) * o, 9, z - Math.sin(y) * o], r: [0, y, 0] }); for (let j = -2; j <= 2; j++) k.add(box(6, 9, 1.2), RIM, { p: [x + Math.sin(y) * j * L / 5, 4.5, z + Math.cos(y) * j * L / 5], r: [0, y, 0] });
  }
  for (let i = 0; i < 10; i++) { const [x, z] = at(i * .628 + .2, 235); k.add(cyl(.5, .8, 30, 6), RIM, { p: [x, 15, z] }).add(box(6, 2.4, 1.6), RIM, { p: [x, 31, z], r: [0, -i * .628, 0] }).add(box(5, 1.6, .4), '#fff2d0', { p: [x * .996, 30.8, z * .996], r: [0, -i * .628 + Math.PI / 2, 0], glow: true }); }
  return k.build();
}

/* ---------- landmarks: one silhouette per world, so each place reads at a glance ---------- */
export function buildLandmark(kind, tint = '#6a5650') {
  return cached('lm' + kind + tint, () => {
    const k = new Kit(.02, 2), r = rng(kind.length * 31 + 5), T = new THREE.Color(tint), mix = (c, a) => '#' + new THREE.Color(c).lerp(T, a).getHexString(), P1 = mix('#4a4744', .25), P2 = mix('#34312f', .2), P3 = mix('#6a5a4a', .3), at = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
    if (kind === 'shards') { for (let i = 0; i < 13; i++) { const [x, z] = at(r() * 6.28, r() * 130), h = 120 + r() * 340 * (1 - Math.hypot(x, z) / 190), w = 16 + r() * 34; k.add(loft([[-h / 2, w, w * .7, 0], [h * .2, w * .72, w * .5, 0], [h / 2, .6, .6, 0]], 5), mix(i % 3 ? '#9fb4bd' : '#6d8894', .35), { p: [x, h / 2 - 20, z], r: [-Math.PI / 2 + (r() - .5) * .5, (r() - .5) * .5, r() * 3], plain: true }); } }
    else if (kind === 'domes') { for (const [x, z, R] of [[0, 0, 130], [170, 40, 74], [-130, 120, 86]]) { k.add(new THREE.SphereGeometry(R, 20, 8, 0, 6.283, 0, 1.45), mix('#8d959a', .15), { p: [x, 0, z] }).add(cyl(R * 1.04, R * 1.1, 18, 20), P2, { p: [x, 9, z] }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI; k.add(new THREE.TorusGeometry(R * 1.005, 2.2, 4, 30, Math.PI), P1, { p: [x, 0, z], r: [0, a, 0] }); } for (let i = 0; i < 26; i++) { const [u, v] = at(i / 26 * 6.283, R * 1.07); if (![[0, 0, 130], [170, 40, 74], [-130, 120, 86]].some(([a, b, c]) => c !== R && Math.hypot(x + u - a, z + v - b) < c * 1.12)) k.add(box(6, 3, 6), '#ffd9a0', { p: [x + u, 13, z + v], glow: true }); } } k.add(box(180, 14, 20), P1, { p: [80, 8, 20], r: [0, -.2, 0] }).add(cyl(3, 6, 260, 8), P2, { p: [-20, 130, -150] }).add(box(5, 5, 5), ER, { p: [-20, 262, -150], glow: true }); }
    else if (kind === 'rail') { for (let i = 0; i < 26; i++) { const t = i / 25, z = -t * 1500, y = 16 + t * t * 380; k.add(box(12, y * 2, 12), P2, { p: [-24, y - 40, z] }).add(box(12, y * 2, 12), P2, { p: [24, y - 40, z] }).add(new THREE.TorusGeometry(32, 5, 6, 12), i % 4 ? P1 : P3, { p: [0, y + 22, z] }); if (i % 2) k.add(new THREE.TorusGeometry(26, 1.2, 4, 12), '#8fd8ff', { p: [0, y + 22, z], glow: true }); if (i) { const y0 = 16 + ((i - 1) / 25) ** 2 * 380, dy = y - y0; for (const x of [-20, 20]) k.add(box(5, 5, Math.hypot(60, dy) + 2), P3, { p: [x, (y + y0) / 2 + 2, z + 30], r: [Math.atan2(dy, 60), 0, 0] }); } } k.add(box(140, 70, 120), P1, { p: [0, 30, 70] }).add(box(90, 40, 90), P2, { p: [0, 80, 70] }); }
    else if (kind === 'ziggurat') { for (let i = 0; i < 6; i++) { const w = 420 - i * 62, y = i * 52; k.add(box(w, 54, w), i % 2 ? P1 : P2, { p: [0, y + 20, 0] }).add(box(w + 10, 5, w + 10), P3, { p: [0, y + 47, 0] }); for (let j = 0; j < 9 - i; j++) for (const s of [-1, 1]) { const u = (j - (8 - i) / 2) * 42; k.add(box(16, 22, 6), RIMC, { p: [u, y + 20, s * (w / 2 + 1)] }).add(box(9, 3, 1), WARM, { p: [u, y + 28, s * (w / 2 + 4.4)], glow: true }).add(box(6, 22, 16), RIMC, { p: [s * (w / 2 + 1), y + 20, u] }); } } k.add(cyl(18, 34, 190, 8), P1, { p: [0, 400, 0] }).add(cyl(8, 8, 60, 8), '#ff7a3a', { p: [0, 510, 0], glow: true }); for (const a of [.78, 2.35, 3.92, 5.5]) { const [x, z] = at(a, 250); k.add(cyl(12, 20, 260, 8), P2, { p: [x, 120, z] }).add(box(5, 5, 5), ER, { p: [x, 251.6, z], glow: true }); } }
    else if (kind === 'refinery') { for (const [x, z] of [[-110, -80], [110, -80], [-110, 80], [110, 80], [0, -80], [0, 80]]) k.add(cyl(13, 17, 180, 8), P2, { p: [x, 40, z] }).add(box(5, 160, 5), P3, { p: [x * .8, 60, z], r: [0, 0, x ? Math.sign(x) * .5 : 0] }); k.add(box(300, 14, 230), P1, { p: [0, 128, 0] }).add(box(310, 4, 240), P3, { p: [0, 137, 0] }); for (let i = 0; i < 22; i++) { const w = 18 + r() * 34, h = 16 + r() * 60; k.add(box(w, h, w), r() > .5 ? P1 : P2, { p: [(r() - .5) * 240, 138 + h / 2, (r() - .5) * 170] }); } for (const [x, z, h] of [[-90, 30, 260], [-60, 56, 210], [100, -40, 230]]) k.add(cyl(7, 11, h, 8), P3, { p: [x, 138 + h / 2, z] }).add(cyl(6, 6, 3, 8), '#ff8a3a', { p: [x, 140 + h, z], glow: true }); for (let i = 0; i < 40; i++) k.add(box(6, 2.4, 1), WARM, { p: [(r() - .5) * 290, 126 + r() * 6, (r() > .5 ? 1 : -1) * 116], glow: true }); k.add(box(24, 46, 24), P2, { p: [132, 158, 0] }).add(box(220, 8, 12), P3, { p: [230, 180, 0], r: [0, 0, .3] }).add(box(120, 3, 3), P2, { p: [184, 190, 0], r: [0, 0, .06] }).add(box(3, 40, 3), P2, { p: [240, 201, 0] }); }
    else if (kind === 'city') { const spots = []; for (let i = 0; i < 400 && spots.length < 42; i++) { const [x, z] = at(r() * 6.28, 24 + Math.sqrt(r()) * 350), w = 30 + r() * 30; if (spots.some(q => Math.hypot(q[0] - x, q[1] - z) < (q[2] + w) * .64)) continue; spots.push([x, z, w]); const yaw = r() * .4, h = (70 + r() * 330) * (1.2 - Math.hypot(x, z) / 420), lean = r() < .22 ? (r() - .5) * .5 : 0; k.add(box(w, h, w * (.7 + r() * .5)), mix(r() > .5 ? '#555a5e' : '#43474a', .12), { p: [x, h / 2 - 12, z], r: [lean, yaw, lean * .7] }); if (!lean) k.add(box(w * .6, h * .16, w * .42), P2, { p: [x, h - 13, z], r: [0, yaw, 0] }); for (let j = 0; j < 5; j++) if (r() > .35) if (!lean) k.add(box(w * 1.03, 2.4, w * .5), r() > .4 ? '#1a1d20' : WARM, { p: [x, h * (.15 + j * .17) - 12, z], r: [0, yaw, 0], glow: r() > .75 }); } }
    else if (kind === 'drill') { for (let i = 0; i < 4; i++) { const [x, z] = at(i * 1.571 + .78, 95); k.add(box(16, 380, 16), P1, { p: [x * .62, 175, z * .62], r: [Math.sin(i * 1.571 + .78) * -.2, 0, Math.cos(i * 1.571 + .78) * .2] }); } for (let i = 0; i < 6; i++) { const w = 190 - i * 24; k.add(box(w, 7, w), i % 2 ? P2 : P3, { p: [0, 40 + i * 56, 0] }); } k.add(cyl(12, 12, 420, 10), '#7e7a72', { p: [0, 190, 0] }).add(cyl(40, 40, 46, 12), P2, { p: [0, 352, 0] }).add(cyl(28, 64, 40, 12), P1, { p: [0, 14, 0] }).add(box(5, 5, 5), ER, { p: [0, 401, 0], glow: true }); for (let i = 0; i < 24; i++) { const f = i % 6, w = 190 - f * 24; k.add(box(8, 3, 1), WARM, { p: [(r() - .5) * w * .8, 40 + f * 56, (i % 4 > 1 ? 1 : -1) * (w / 2 + .3)], glow: true }); } }
    return k.build();
  });
}
const RIMC = '#1f2022';

/* ---------- support craft and bosses ---------- */
export function buildDrone(kind = 'repair') {
  const g = cached('drone' + kind, () => { const k = new Kit(.3), A = kind === 'repair' ? '#3cff9a' : '#ffb54a', H = '#8d8f88', H2 = '#3b3e40'; k.add(loft([[-1.3, .7, .4, 0], [0, 1.1, .7, 0], [1.4, .8, .5, 0]], 6), H).add(box(1.3, .16, .2), A, { p: [0, .1, -1.36], glow: true }).add(box(2.6, .2, .5), H2, { p: [1.9, .4, 0], mirror: true }).add(cyl(.8, .8, .3, 12), H2, { p: [3, .5, 0], mirror: true }).add(cyl(.6, .6, .1, 12), '#9fe4ff', { p: [3, .3, 0], mirror: true, glow: true });
    if (kind !== 'repair') k.add(box(1.5, .5, .7), H2, { p: [0, -.72, .1] }); for (const z of [-.8, .8]) k.add(box(.16, 1.5, .16), '#c8a24a', { p: [.9, -.9, z], r: [0, 0, .35], mirror: true }).add(box(.5, .16, .3), H2, { p: [1.1, -1.6, z], mirror: true }); if (kind !== 'repair') for (const x of [-.5, .5]) k.add(cylZ(.18, .18, 2.4, 8), '#d9d6cd', { p: [x, -.9, 0] }).add(cylZ(.04, .18, .5, 8), '#c7502c', { p: [x, -.9, -1.4] }); else k.add(cylZ(.3, .3, 1.6, 8), '#c8a24a', { p: [0, -.8, 0] }); k.add(cyl(.03, .05, 1.2, 5), H2, { p: [.3, 1.1, .5] }); return k.build(); });
  const s = glowSprite(kind === 'repair' ? '#3cff9a' : '#ffb54a', 7, .55); g.add(s); return g;
}
// engine housing: a ribbed collar the flame comes out of, with a throat inside
export function bell(k, x, y, z, r, c = '#3a3d40', c2 = '#1d1f22', hot = '#ff8a4a') { k.add(cylZ(r * 1.16, r * 1.3, r * 1.5, 14), c2, { p: [x, y, z - r * .6] }).add(cylZ(r * 1.42, r * 1.42, r * .24, 14), c, { p: [x, y, z - r * .3] }).add(cylZ(r * 1.02, r * 1.02, r * .1, 14), hot, { p: [x, y, z + r * .16], glow: true }); for (let i = 0; i < 8; i++) { const a = i * .785 + .2; k.add(box(r * .3, r * .2, r * 1.3), c, { p: [x + Math.cos(a) * r * 1.26, y + Math.sin(a) * r * 1.26, z - r * .5], r: [0, 0, a + 1.571] }); } }
// a small twin gun that belongs to the hull
const popgun = (k, x, y, z, c, c2, up = 1) => { const Y = k.top(x, z, up, y); if (Y === null) return; k.add(cyl(2.4, 3, 3, 8), c, { p: [x, Y + .8 * up, z] }).add(box(3.4, 2.4, 4), c2, { p: [x, Y + 3 * up, z] }); for (const e of [-.9, .9]) k.add(cylZ(.35, .42, 7, 6), c, { p: [x + e, Y + 3.4 * up, z - 4.6] }); };
// every live part of a big ship, seated: call it last, before build()
export function mounts(k, M) { if (M.reactor) k.seat(M.reactor, 19); for (const p of M.nodes || []) k.seat(p, 10); for (const p of M.guns || []) k.seat(p, p[1] < 0 ? 10 : 8.4); return M; }
// Enemy flying fortress. Nose -Z. Hard points are returned so combat can mount targets on them.
export function buildFortress(tier = 1) {
  const g = cached('fort' + tier, () => {
    const k = new Kit(.035, 3), r = rng(50 + tier), H = ['', '#5d4a44', '#4d3230', '#2b2627'][tier], H2 = '#2c2a2b', D = '#1b1b1c', A = tier === 3 ? '#ffc23d' : '#ff3a24';
    k.add(loft([[-150, 8, 7, 0], [-118, 24, 15, 0], [-40, 38, 20, 0], [70, 42, 22, 0], [128, 30, 16, 0]]), H).add(loft([[-96, 10, 5, 0], [-30, 19, 11, 0], [70, 17, 10, 0], [104, 9, 6, 0]]), H2, { p: [0, 21, 0] }).add(loft([[-70, 8, 6, 0], [0, 16, 9, 0], [80, 11, 7, 0]]), H2, { p: [0, -22, 0] });
    k.add(slab([36, 0, -40, 90, 9], [128, -14, 40, 104, 4]), H, { mirror: true }).add(slab([88, -6, 8, 26, 7], [129, -14, 38, 52, 4.6]), A, { mirror: true, plain: true }).add(slab([20, 18, 40, 118, 5], [58, 74, 96, 134, 2], true), H, { mirror: true }).add(loft([[-60, 6, 6, 0], [-10, 13, 12, 0], [70, 12, 11, 0], [104, 8, 8, 0]]), H2, { p: [78, -10, 16], mirror: true });
    k.add(cylZ(8, 11, 60, 12), D, { p: [0, 0, -150] }).add(cylZ(12, 12, 8, 12), H2, { p: [0, 0, -168] }).add(cylZ(6, 6, 3, 12), A, { p: [0, 0, -180.4], glow: true }); for (const a of [.78, 2.36, 3.93, 5.5]) k.add(box(4, 4, 52), H2, { p: [Math.cos(a) * 14, Math.sin(a) * 14, -150] });
    k.add(box(26, 14, 22), H2, { p: [0, 38, 48] }).add(box(27, 2, 1), A, { p: [0, 41, 36.6], glow: true }).add(box(18, 8, 16), H, { p: [0, 49, 50] }).add(cyl(.6, 1, 26), D, { p: [5, 62, 54] }).add(cyl(.5, .8, 18), D, { p: [-5, 58, 50] });
    for (let i = 0; i < 90; i++) { const z = -100 + r() * 210, x = 8 + r() * 24; k.add(box(3 + r() * 8, 2 + r() * 5, 4 + r() * 12), r() > .5 ? H2 : D, { p: [x, 17, z], mirror: r() > .3, sit: [0, 1, 0], sink: .3 + r() * .35 }); } for (let i = 0; i < 60; i++) k.add(box(.8, 1.2, 3), A, { p: [38, i % 3 ? 10.5 + r() * 4 : -11 - r() * 3, -96 + r() * 200], mirror: true, glow: true, sit: [1, 0, 0] }); for (let i = 0; i < 9; i++) k.add(cylZ(1.4, 1.4, 60, 6), '#5a3a2a', { p: [22 + i * 1.4, 19 - i * .8, -20 + (i % 3) * 40], mirror: true });
    for (const [x, y, z, q] of [[24, 0, 131, 11], [78, -10, 121, 8]]) for (const e of [-1, 1]) bell(k, x * e, y, z, q, H2, D, A);
    for (let i = 0; i < 5; i++) { const x = 44 + i * 13, z = 6 + i * 11; k.add(box(9, 2.4, 26), i % 2 ? D : H2, { p: [x, 0, z + 30], mirror: true, sit: [0, 1, 0], sink: .5 }).add(box(1.2, 1.4, 60 - i * 5), H2, { p: [x + 6, 0, z + 28], mirror: true, sit: [0, 1, 0], sink: .4 }); } // wing plates and spars
    for (const [x, z] of [[54, 40], [100, 62], [112, 68]]) { k.add(box(2.4, 7, 16), H2, { p: [x, -11, z], mirror: true, sit: [0, -1, 0], sink: .4 }); const y = k.top(x, z, -1); for (const e of [-3, 3]) k.add(cylZ(1.6, 1.6, 22, 8), '#8d8a82', { p: [x + e, y - 1, z - 2], mirror: true }).add(cylZ(.2, 1.6, 5, 8), A, { p: [x + e, y - 1, z - 15.4], mirror: true, plain: true }); } // missiles under the wings
    for (let i = 0; i < 4; i++) k.add(slab([25 + i * 8, 26 + i * 12, 58 + i * 14, 114 + i * 4, 6.2 - i * .7], [27 + i * 8, 29 + i * 12, 60 + i * 14, 114.6 + i * 4, 6 - i * .7], true), D, { mirror: true, plain: true }); k.add(box(1.8, 1.8, 24), A, { p: [58, 74.6, 116], mirror: true, glow: true }); // fin ribs and tip light
    for (const [x, z] of [[14, -96], [30, -20], [34, 74]]) for (const e of [-1, 1]) popgun(k, x * e, 60, z, D, H2); for (const z of [-80, 60]) for (const e of [-1, 1]) popgun(k, 12 * e, -80, z, D, H2, -1);
    for (let i = 0; i < 10; i++) k.add(box(4, 15, 5), i % 2 ? D : H2, { p: [40, 0, -88 + i * 18], mirror: true, sit: [1, 0, 0], sink: .5 }); for (let i = 0; i < 5; i++) k.add(box(22, 1.4, 2), D, { p: [0, 7 - i * 3.4, 130], sit: [0, 0, 1], sink: .3 });
    k.add(new THREE.SphereGeometry(4.6, 10, 7), '#8a8278', { p: [8, 53, 54] }).add(box(18, 1, 2.6), D, { p: [5, 70, 54] }).add(box(1.6, 1.6, 1.6), A, { p: [5, 75.6, 54], glow: true });
    const M = mounts(k, { reactor: [0, 34, 0], nodes: [[104, 0, 60], [-104, 0, 60], [0, 38, -40], [0, -40, 20], [78, 6, -28], [-78, 6, -28]].slice(0, tier === 1 ? 4 : 6), guns: [[25, 24, -64], [-25, 24, -64], [58, 12, 40], [-58, 12, 40], [0, -36, -40], [27, 24, 24], [-27, 24, 24]].slice(0, 3 + tier * 2 - (tier > 2 ? 2 : 0)) }); const o = k.build(); Object.assign(o.userData, M, { engines: [[24, 0, 132, 11], [-24, 0, 132, 11], [78, -10, 122, 8], [-78, -10, 122, 8]], box: [48, 24, 150], nose: [0, 0, -182] }); return o;
  });
  g.userData.flames = []; for (const [x, y, z, r] of g.userData.engines) { const f = new THREE.Mesh(flameGeo, flameMat('#ff6a3a')); f.position.set(x, y, z); f.scale.set(r, r, r * 5); f.userData.r = r; g.userData.flames.push(f); g.add(f); const q = glowSprite('#ff6a3a', r * 6, .7); q.position.set(x, y, z + 3); g.add(q); f.userData.glow = q; } return g;
}
// Long dagger hull: a split prow widening to a broad stern, with a raised command tower. sections are [z, halfWidth, ridgeHeight, keelDepth].
function wedge(sec) {
  const quads = [], v = []; for (let i = 0; i < sec.length - 1; i++) { const [z0, w0, h0, d0] = sec[i], [z1, w1, h1, d1] = sec[i + 1], c = [0, 0, (z0 + z1) / 2], e = 3; for (const s of [-1, 1]) quads.push([[0, h0, z0], [s * w0, e, z0], [0, h1, z1], [s * w1, e, z1], c], [[0, -d0, z0], [s * w0, -e, z0], [0, -d1, z1], [s * w1, -e, z1], c], [[s * w0, e, z0], [s * w0, -e, z0], [s * w1, e, z1], [s * w1, -e, z1], [0, 0, c[2]]]); }
  const L = sec[sec.length - 1], F = sec[0]; for (const [S, k] of [[F, 1], [L, -1]]) quads.push([[-S[1], 0, S[0]], [0, S[2], S[0]], [0, -S[3], S[0]], [S[1], 0, S[0]], [0, 0, S[0] + k]]);
  for (const [a, b, c, d, o] of quads) for (const t of [[a, b, c], [b, d, c]]) { const n = [0, 1, 2].map(i => { const j = (i + 1) % 3, k = (i + 2) % 3; return (t[1][j] - t[0][j]) * (t[2][k] - t[0][k]) - (t[1][k] - t[0][k]) * (t[2][j] - t[0][j]); }), m = [0, 1, 2].map(i => (t[0][i] + t[1][i] + t[2][i]) / 3 - o[i]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0) v.push(...t[0], ...t[1], ...t[2]); else v.push(...t[0], ...t[2], ...t[1]); }
  return Object.assign(triGeo(v), { quads: quads.slice(0, -2) });
}
export function buildDreadnought(tier = 1) {
  const g = cached('dread' + tier, () => {
    const k = new Kit(.03, 5), r = rng(70 + tier), H = '#74777a', H2 = '#4b4e52', D = '#202224', L = '#dfeaf2', A = tier > 1 ? '#ffc23d' : '#ff3a24';
    k.add(wedge([[-250, 5, 3, 3], [-90, 46, 14, 12], [70, 96, 27, 22], [138, 118, 32, 24]]), H).add(wedge([[-120, 6, 8, 2], [0, 28, 20, 2], [116, 54, 38, 2]]), H2, { p: [0, 10, 14] }).add(wedge([[-20, 10, 12, 2], [104, 30, 30, 2]]), H, { p: [0, 34, 24] });
    // ridge line, plated prow and shouldered bridge
    k.add(wedge([[-214, 2.4, 6.4, 0], [-90, 6, 19, 0], [-20, 9, 26, 0]]), H2).add(loft([[-24, 34, 13, 0], [4, 40, 17, 0], [22, 36, 15, 0]], 6), H2, { p: [0, 62.9, 107.2] }).add(loft([[-14, 21, 9, 0], [14, 24, 10, 0]], 6), H, { p: [0, 80, 108] }).add(box(7, 40, 20), D, { p: [22, 66, 112], r: [0, 0, .3], mirror: true });
    for (let i = 0; i < 13; i++) { const z = -222 + i * 14, w = (z + 250) * .27; k.add(box(w * .78, 1.2, 9), i % 3 ? H : H2, { p: [w * .46, 14 * (z + 250) / 160 * .56 + 2.4, z], r: [0, .0, -.27], mirror: true }); }
    for (let i = 0; i < 5; i++) { const z = -60 + i * 34, w = (z + 250) * .3; for (const s of [-1, 1]) { const q = k.seat([s * w * .74, 8, z], 5.4, D, H2), y = q[1]; k.add(loft([[-6, 3.4, 1.6, 0], [0, 5, 2.7, 0], [6, 4.2, 2.2, 0]], 6), H2, { p: [q[0], y + 2.4, z] }); for (const e of [-1.7, 1.7]) k.add(cylZ(.9, 1.1, 15, 6), D, { p: [q[0] + e, y + 2.7, z - 11] }).add(cylZ(1.4, 1.4, 2.4, 6), H2, { p: [q[0] + e, y + 2.7, z - 18] }); } }
    for (let i = 0; i < 70; i++) { const z = -120 + r() * 240, w = (z + 250) * .3, x = r() * w * .75; k.add(box(4 + r() * 9, 2 + r() * 5, 6 + r() * 14), r() > .5 ? H2 : D, { p: [x, -2, z], mirror: true, sit: [0, -1, 0], sink: .35 + r() * .3 }); } for (let i = 0; i < 6; i++) k.add(box(40 - i * 2, .8, .8), L, { p: [0, 53 + i * 4, 81], glow: i % 2 === 0, sit: [0, 0, -1] });
    k.add(box(30, 34, 26), H2, { p: [0, 74, 108] }).add(loft([[-14, 26, 6, 0], [6, 34, 9, 0], [16, 30, 7, 0]], 6), H, { p: [0, 97, 106] }).add(box(50, 2.4, 1), L, { p: [0, 98, 91.6], glow: true }).add(new THREE.SphereGeometry(8, 10, 8), H2, { p: [20, 110, 110], mirror: true }).add(cyl(.6, 1.2, 30, 6), D, { p: [0, 118, 108] });
    for (let i = 0; i < 170; i++) { const z = -70 + r() * 190, w = (z + 250) * .3, x = r() * w * .8; k.add(box(3 + r() * 9, 2 + r() * 6, 5 + r() * 14), r() > .5 ? H2 : D, { p: [x, 3, z], mirror: r() > .25, sit: [0, 1, 0], sink: .3 + r() * .35 }); }
    for (let i = 0; i < 120; i++) { const z = -160 + r() * 290, w = (z + 250) * .3; k.add(box(1, .9, 2.2), L, { p: [w, (r() - .5) * 4.6, z], mirror: true, glow: true, sit: [1, 0, 0], sink: .5 }); } for (let i = 0; i < 22; i++) k.add(box(2.6, 7, 6), D, { p: [Math.min((i * 15 + 50) * .3 + .4, 116.6), 0, -200 + i * 15], mirror: true });
    k.add(box(56, 5, 70), D, { p: [0, -20, 60] }).add(box(40, 1, 56), A, { p: [0, -23, 60], glow: true });
    for (const [x, y, z, q] of [[0, 4, 140, 17], [46, 2, 140, 13], [82, 0, 140, 8]]) for (const e of x ? [-1, 1] : [1]) bell(k, x * e, y, z, q * .84, H2, D, '#bfe0ff');
    for (let i = 0; i < 44; i++) { const z = -236 + r() * 170, w = (z + 250) * .28; k.add(box(1.4 + r() * w * .2, 1.4 + r() * 2.6, 5 + r() * 12), r() > .45 ? H2 : D, { p: [w * (.1 + r() * .7), 3, z], mirror: true, sit: [0, 1, 0], sink: .4 }).add(box(1.4 + r() * w * .2, 1.4 + r() * 2.6, 5 + r() * 12), r() > .45 ? H2 : D, { p: [w * (.1 + r() * .7), -3, z], mirror: true, sit: [0, -1, 0], sink: .4 }); } // the bow was bare plate
    for (const z of [-196, -168, -140, -92, 0, 44]) for (const e of [-1, 1]) popgun(k, e * (z + 250) * .19, 60, z, D, H2); for (const z of [-150, -70, -20]) for (const e of [-1, 1]) popgun(k, e * (z + 250) * .16, -60, z, D, H2, -1);
    for (let i = 0; i < 10; i++) for (const e of [0, 1]) k.add(box(5, 2.6, 5), e ? '#7a3626' : '#55585a', { p: [78 + e * 7, 8, 44 + i * 6.6], mirror: true, sit: [0, 1, 0], sink: .3 }); // launch cells
    for (const [z, h] of [[-226, 12], [-204, 18]]) { const y = k.top(0, z); k.add(cyl(.4, .9, h, 6), D, { p: [0, y + h / 2 - .6, z] }).add(box(h * .55, .5, .8), D, { p: [0, y + h * .7, z] }).add(box(1.2, 1.2, 1.2), A, { p: [0, y + h - .4, z], glow: true }); }
    for (let i = 0; i < 6; i++) k.add(box(16, 9, 3), i % 2 ? D : H2, { p: [-55 + i * 22, 12, 138], sit: [0, 0, 1], sink: .4 }); for (const x of [-14, 14]) k.add(cyl(.5, 1, 24, 6), D, { p: [x, 113, 102] }).add(box(9, .7, 1), D, { p: [x, 119, 102] }); k.add(box(3, 3, 60), '#6a4a34', { p: [30, 40, 60], mirror: true, sit: [0, 1, 0], sink: .4 });
    k.add(box(4, 9, 74), H2, { p: [28, -23, 60], mirror: true }).add(box(60, 9, 4), H2, { p: [0, -23, 24] }).add(box(60, 9, 4), H2, { p: [0, -23, 96] }); // hangar mouth gets a frame
    const M = mounts(k, { reactor: [0, 60, 58], nodes: [[20, 112, 110], [-20, 112, 110], [68, 18, 92], [-68, 18, 92], [0, 40, -30], [0, -34, 0]].slice(0, tier === 1 ? 4 : 6), guns: [[24, 18, -64], [-24, 18, -64], [48, 14, 24], [-48, 14, 24], [84, 10, 114], [-84, 10, 114], [0, 22, -112]].slice(0, 3 + tier * 2) }); const o = k.build(); Object.assign(o.userData, M, { engines: [[0, 4, 140, 17], [46, 2, 140, 13], [-46, 2, 140, 13], [82, 0, 140, 8], [-82, 0, 140, 8]], box: [70, 26, 190], nose: [0, 0, -250] }); return o;
  });
  g.userData.flames = []; for (const [x, y, z, r] of g.userData.engines) { const f = new THREE.Mesh(flameGeo, flameMat('#7ab8ff')); f.position.set(x, y, z); f.scale.set(r, r * .7, r * 4); f.userData.r = r; g.userData.flames.push(f); g.add(f); const q = glowSprite('#7ab8ff', r * 6, .7); q.position.set(x, y, z + 3); g.add(q); f.userData.glow = q; } return g;
}
export function buildNode() { return cached('node', () => { const k = new Kit(.1).add(cyl(8, 10, 5, 8), '#2a2b2e', {}).add(new THREE.IcosahedronGeometry(6, 1), '#74b8ff', { p: [0, 6, 0], s: .8, glow: true }); for (let i = 0; i < 3; i++) k.add(new THREE.TorusGeometry(6.3, .55, 5, 16), '#6a5a50', { p: [0, 6, 0], r: [0, i * 1.047, 0] }); for (let i = 0; i < 8; i++) k.add(box(2.6, 2, 2), '#3a3634', { p: [Math.cos(i * .785 + .39) * 8.6, 1, Math.sin(i * .785 + .39) * 8.6], r: [0, -i * .785 - .39, 0] }); k.add(new THREE.TorusGeometry(6.4, .7, 5, 16), '#b9782f', { p: [0, 6, 0], r: [1.571, 0, 0] }); for (let i = 0; i < 4; i++) k.add(box(1.6, 12, 1.6), '#5a4a44', { p: [Math.cos(i * 1.571) * 7.4, 5, Math.sin(i * 1.571) * 7.4] }); const g = k.build(), s = glowSprite('#4a90ff', 34, .7); s.position.y = 6; g.add(s); return g; }); }
export function buildReactor() { return cached('reactor', () => { const k = new Kit(.06).add(cyl(15, 19, 10, 8), '#2a2628', {}).add(cyl(9, 9, 16, 10), '#ff6a35', { p: [0, 10, 0], glow: true }).add(new THREE.TorusGeometry(12, 1.8, 6, 16), '#5a4a44', { p: [0, 12, 0], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 8; i++) { const a = i * .785; k.add(box(1.4, 18, 2.4), '#3a3230', { p: [Math.cos(a) * 10, 11, Math.sin(a) * 10], r: [0, -a, 0] }).add(cyl(.8, .8, 12, 6), '#7a4a30', { p: [Math.cos(a + .39) * 14.4, 4, Math.sin(a + .39) * 14.4], r: [Math.sin(a + .39) * .45, 0, -Math.cos(a + .39) * .45] }); } k.add(cyl(7, 10.6, 5, 8), '#4a3e3a', { p: [0, 21, 0] }).add(cyl(2, 3.4, 5, 8), '#2a2628', { p: [0, 25.4, 0] }); const g = k.build(), s = glowSprite('#ff5a28', 60, .55); s.position.y = 12; g.add(s); return g; }); }

/* ---------- planets (space view) ---------- */
export function ringMesh(R, color, o = 1) { const m = new THREE.Mesh(new THREE.RingGeometry(R * 1.25, R * 2.35, 128, 1), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { nz: { value: skyNoise }, c: { value: new THREE.Color(color) }, r: { value: R }, o: { value: o } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform sampler2D nz;uniform vec3 c;uniform float r,o;void main(){float q=length(p.xy)/r,a=(.3+.9*texture2D(nz,vec2(q*2.7,.31)).g)*(.4+.8*texture2D(nz,vec2(q*.8,.7)).r);a*=smoothstep(1.25,1.33,q)*smoothstep(2.35,2.25,q)*(1.-.85*smoothstep(1.9,1.92,q)*smoothstep(2.02,2.,q));gl_FragColor=vec4(c*(.7+a*.7),clamp(a,0.,1.)*o);}' })); m.rotation.set(1.32, .3, 0); return m; }
export const planetTexture = p => planetMaps(p).map;
export function buildPlanet(p, R, seg = 48) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(R, seg, seg / 2), new THREE.MeshStandardMaterial({ map: planetMaps(p).map, normalMap: planetMaps(p).normal, roughness: 1, metalness: 0, envMapIntensity: 0 }));
  g.add(body); g.userData.body = body; if (p.ring) g.add(ringMesh(R, p.colors[1], p.id === 'saturn' ? 1 : .45));
  if (!p.airless) g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, seg, seg / 2), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(p.sky[2]) } },
    vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,v;uniform vec3 c;void main(){float f=pow(clamp(-dot(n,v)*2.6,0.,1.),2.);gl_FragColor=vec4(c*f*.8,1.);}' })));
  return g;
}
