// What the ground is made of. Two tiling surfaces, loose soil and hard rock, each with real relief:
// red and green are the slope of the surface, blue its roughness, alpha its height (which also shades the hollows).
import * as THREE from 'three';
import { touch } from './air.js';
const S = 256, sm = t => t * t * (3 - 2 * t), fl = Math.floor;
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, n, s) => { const X = fl(x), Y = fl(y), u = sm(x - X), v = sm(y - Y), h = (a, b) => hash(((a % n) + n) % n, ((b % n) + n) % n, s), p = h(X, Y), q = h(X, Y + 1); return (p + (h(X + 1, Y) - p) * u) * (1 - v) + (q + (h(X + 1, Y + 1) - q) * u) * v; };
const cells = (x, y, n, s) => { const X = fl(x), Y = fl(y); let a = 9, b = 9; for (let j = Y - 1; j <= Y + 1; j++) for (let i = X - 1; i <= X + 1; i++) { const I = ((i % n) + n) % n, J = ((j % n) + n) % n, d = Math.hypot(i + hash(I, J, s) - x, j + hash(I, J, s + 9) - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [a, b - a]; };
const HEIGHTS = {
  // grains, small stones and soft ripples
  soil: (u, v) => { const w = vn(u * 4, v * 4, 4, 3) * .5 + vn(u * 9, v * 9, 9, 4) * .25, c = cells(u * 14, v * 14, 14, 5), st = Math.max(0, .34 - c[0]) * 1.5; return w * .55 + vn(u * 32, v * 32, 32, 6) * .16 + vn(u * 70, v * 70, 70, 7) * .1 + st; },
  // split blocks: flat faces, sharp cracks between them, and layers
  rock: (u, v) => { const q = (vn(u * 6, v * 6, 6, 11) - .5) * .09, a = cells((u + q) * 5, (v + q) * 7, 1e6, 0).length && cells(u * 5 + (vn(u * 10, v * 10, 10, 12) - .5) * .5, v * 7 + (vn(u * 10, v * 10, 10, 13) - .5) * .5, 35, 14), b = cells(u * 15, v * 19, 285, 15); let r = 0, k = .5, w = 1; for (let i = 0, n = 6; i < 4; i++, n *= 2) { let x = 1 - Math.abs(vn(u * n, v * n, n, 20 + i) * 2 - 1); x *= x * w; w = Math.min(1, x * 2); r += x * k; k *= .5; } return Math.min(1, a[1] * 3.2) * .34 + Math.min(1, b[1] * 3) * .12 + r * .5; },
};
const made = {};
export function surface(kind) {
  if (made[kind]) return made[kind]; const f = HEIGHTS[kind], H = new Float32Array(S * S), D = new Uint8Array(S * S * 4); let lo = 9, hi = -9;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let u = x / S, v = y / S, h = f(u, v); if (kind === 'rock') { const e = .08, a = Math.min(1, x / S / e), b = Math.min(1, y / S / e); if (a < 1 || b < 1) { const s = sm(a), t = sm(b); h = (h * s + f(u + 1, v) * (1 - s)) * t + (f(u, v + 1) * s + f(u + 1, v + 1) * (1 - s)) * (1 - t); } } H[y * S + x] = h; lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const at = (x, y) => (H[((y + S) % S) * S + (x + S) % S] - lo) / (hi - lo), G = kind === 'rock' ? 9 : 6;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, h = at(x, y), dx = (at(x - 1, y) - at(x + 1, y)) * G, dy = (at(x, y - 1) - at(x, y + 1)) * G, l = Math.hypot(dx, dy, 1); D[i] = 127.5 + 127.5 * dx / l; D[i + 1] = 127.5 + 127.5 * dy / l; D[i + 2] = 255 * Math.max(.3, Math.min(1, kind === 'rock' ? .92 - h * .34 + (hash(x, y, 2) - .5) * .06 : .97 - h * .2)); D[i + 3] = 255 * h; }
  const t = made[kind] = new THREE.DataTexture(D, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = touch ? 2 : 8; t.needsUpdate = true; return t;
}
// GLSL shared by the missions and the endless run. p is the place, n the smooth normal. Fills gN (push for the normal), gR (roughness), gO (shade in the hollows).
// phones read four textures instead of five, and the fine grain fades out sooner so it cannot shimmer
const LIGHT = `uniform sampler2D pS,pR;vec3 gN;float gR,gO,gK;
void surf(vec3 p,vec3 n,float dist){vec3 an=abs(n);float near=1.-smoothstep(120.,620.,dist),mid=1.-smoothstep(900.,2600.,dist),st=1.-smoothstep(.62,.9,an.y);bool sx=an.x>an.z;vec2 su=sx?p.zy:p.xy;
  vec4 s2=texture2D(pS,p.xz*.005),r2=texture2D(pR,su*.00390625),f1=st>.5?texture2D(pR,su*.015):texture2D(pS,p.xz*.02);gK=smoothstep(.38,.62,st+(r2.a-s2.a)*.45);
  vec2 f=(f1.xy*2.-1.)*near,a=f*.34+(s2.xy*2.-1.)*.34*mid,b=f*.8+(r2.xy*2.-1.)*.95*mid;vec3 A=vec3(a.x,0.,a.y),B=sx?vec3(0.,b.y,b.x):vec3(b.x,b.y,0.);gN=mix(A,B,gK);gR=mix(mix(.95,f1.b,near),r2.b,gK);gO=mix(mix(.95,.72+.4*f1.a,near)*(.84+.3*s2.a),(.5+.68*r2.a)*mix(1.,.72+.45*f1.a,near),gK);}`;
export const SURFACE = touch ? LIGHT : `uniform sampler2D pS,pR;vec3 gN;float gR,gO,gK;
void surf(vec3 p,vec3 n,float dist){vec3 an=abs(n);float near=1.-smoothstep(260.,1500.,dist),st=1.-smoothstep(.62,.9,an.y);
  vec4 s1=texture2D(pS,p.xz*.02),s2=texture2D(pS,p.xz*.005);bool sx=an.x>an.z;vec2 su=sx?p.zy:p.xy;vec4 r1=texture2D(pR,su*.015),r2=texture2D(pR,su*.00390625);
  gK=smoothstep(.38,.62,st+(r2.a-s2.a)*.45);float pa=smoothstep(.3,.72,texture2D(pS,p.zx*.00137).a);vec2 a=(s1.xy*2.-1.)*near*mix(.14,.62,pa)+(s2.xy*2.-1.)*mix(.2,.5,pa),b=(r1.xy*2.-1.)*(.25+.75*near)*.9+(r2.xy*2.-1.)*1.1;
  vec3 A=vec3(a.x,0.,a.y),B=sx?vec3(0.,b.y,b.x):vec3(b.x,b.y,0.);gN=mix(A,B,gK);gR=mix(mix(.95,s1.b,near),mix(r2.b,r1.b,near),gK);gO=mix(mix(1.,mix(.9,.66+.5*s1.a,near)*(.78+.4*s2.a),.35+.65*pa),(.45+.75*r2.a)*mix(1.,.62+.6*r1.a,near),gK);}`;
