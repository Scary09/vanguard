// Damage that stays where it landed: paint burnt off, metal bent in, a torn hole that glows and cools, and smoke from that spot.
// Any model built from hull parts can carry it. The first hit gives it its own copy of the hull material with a short list of wounds.
import * as THREE from 'three';
const V = THREE.Vector3, _a = new V(), _b = new V(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), A = new V(), B = new V(), C = new V();
const VERT = n => `uniform mat4 wInv;uniform vec4 wP[${n}];varying vec3 hq;`, FRAG = n => `uniform vec4 wP[${n}];uniform float wH[${n}],wK;varying vec3 hq;float hS,hG;float wh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float wn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const inject = (s, n, u) => {
  Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT(n)).replace('#include <begin_vertex>', `#include <begin_vertex>\nhq=(wInv*modelMatrix*vec4(transformed,1.)).xyz;{float dn=0.;for(int i=0;i<${n};i++)if(wP[i].w>0.)dn=max(dn,(1.-smoothstep(0.,wP[i].w,distance(hq,wP[i].xyz)))*wP[i].w);transformed-=normal*dn*.16;}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG(n)).replace('#include <color_fragment>', `#include <color_fragment>\nhS=0.;hG=0.;float hB=0.,hC=0.;for(int i=0;i<${n};i++)if(wP[i].w>0.){float r=wP[i].w*wK,d=distance(hq,wP[i].xyz)/max(r,.01);if(d<1.7){vec3 e=hq/r;float j=wn(e*2.6)*.62+wn(e*6.3)*.38,q=d+(j-.5)*1.15;hS=max(hS,1.-smoothstep(.45,1.35,q));hB=max(hB,smoothstep(.34,.4,q)*(1.-smoothstep(.5,.62,q)));hC=max(hC,1.-smoothstep(.27,.35,q));hG=max(hG,wH[i]*smoothstep(.12,.3,q)*(1.-smoothstep(.32,.46,q))*(.5+j));}}diffuseColor.rgb*=1.-.8*hS;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.32,.3),hB*.75);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.01,.009),hC);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(1.,.45,hB),hS);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-hS;totalEmissiveRadiance+=vec3(2.6,.62,.09)*hG*hG*2.2;');
};
const skin = (src, n, u) => { const m = src.clone(), was = src.onBeforeCompile, key = src.customProgramCacheKey(); m.onBeforeCompile = function (s, r) { was.call(src, s, r); inject(s, n, u); }; m.customProgramCacheKey = () => key + 'w' + n; m.bare = src; return m; };
const inside = (o, root) => { for (; o; o = o.parent) if (o === root) return true; return false; };
const uni = n => ({ wInv: { value: new THREE.Matrix4() }, wP: { value: Array.from({ length: n }, () => new THREE.Vector4()) }, wH: { value: new Float32Array(n) }, wK: { value: 1 } });
const fits = m => m && m.isMeshStandardMaterial && m.vertexColors && !m.transparent;

export class Wounds {
  constructor(fx, lite) { this.fx = fx; this.lite = lite; this.L = new Map(); }
  // points on the skin of a model, picked once, so a mark never floats beside the hull
  #skinPoints(root) {
    root.updateMatrixWorld(true); _m.copy(root.matrixWorld).invert(); const M = [], out = []; let T = 0; root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && fits(o.material)) { const n = (o.geometry.index?.count || o.geometry.attributes.position.count) / 3; M.push([o, n]); T += n; } }); if (!T) return out;
    for (const [o, n] of M) { const g = o.geometry, P = g.attributes.position, I = g.index, k = Math.max(4, Math.round(520 * n / T)); _n.multiplyMatrices(_m, o.matrixWorld); for (let i = 0; i < k; i++) { const t = (Math.random() * n | 0) * 3, ix = q => I ? I.getX(t + q) : t + q; A.fromBufferAttribute(P, ix(0)); B.fromBufferAttribute(P, ix(1)); C.fromBufferAttribute(P, ix(2)); let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } out.push(A.clone().addScaledVector(B.sub(A), u).addScaledVector(C.sub(A), v).applyMatrix4(_n)); } }
    return out;
  }
  #open(root, n) {
    const u = uni(n), map = new Map(); let any = false; root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && fits(o.material)) { any = true; const k = o.material; if (k.bare && k.on !== root && inside(k.on, root)) return; /* a gun on this hull with marks of its own keeps them */ const s = k.bare || k; o.userData.sound ||= s; if (!map.has(s)) { const m = skin(s, n, u); m.on = root; map.set(s, m); } o.material = map.get(s); } }); const w = { u, i: -1, n, k: 0, t: 0, pts: null, mats: [...map.values()], any }; this.L.set(root, w); return w;
  }
  // p: where it hit, dir: the way the shot was going, r: size of the mark. snap: move the mark onto the nearest skin
  hit(root, p, dir, r, { n = 6, snap = true, heat = 1 } = {}) {
    if (!root) return; const w = this.L.get(root) || this.#open(root, this.lite ? Math.ceil(n / 2) : n); if (!w.any) return; if (w.t > 0 && r < 3) return; w.t = .09; root.updateMatrixWorld(); const s = root.matrixWorld.getMaxScaleOnAxis(); r /= s; w.u.wInv.value.copy(root.matrixWorld).invert(); _a.copy(p).applyMatrix4(w.u.wInv.value);
    if (snap) { w.pts ||= this.#skinPoints(root); if (!w.pts.length) return; if (dir) _b.copy(dir).transformDirection(w.u.wInv.value); let b = null, bs = 1e9; for (const q of w.pts) { C.copy(q).sub(_a); const a = dir ? C.dot(_b) : 0, d = dir ? Math.sqrt(Math.max(0, C.lengthSq() - a * a)) + a * .35 : C.length(); if (d < bs) { bs = d; b = q; } } _a.copy(b); }
    const P = w.u.wP.value, H = w.u.wH.value; let j = -1; for (let i = 0; i < w.n; i++) if (P[i].w > 0 && _b.set(P[i].x, P[i].y, P[i].z).distanceTo(_a) < Math.max(P[i].w, r) * .55) { j = i; break; }
    if (j >= 0) { P[j].w = Math.min(P[j].w * 1.12 + r * .05, r * 2.1); H[j] = Math.max(H[j], heat); } else { j = -1; let least = 1e9; for (let q = 1; q <= w.n; q++) { const i = (w.i + q) % w.n; if (P[i].w < least - .01) { least = P[i].w; j = i; } } w.i = j; /* the smallest mark makes room */ P[j].set(_a.x, _a.y, _a.z, r); H[j] = heat; w.k = Math.min(w.n, w.k + 1); }
  }
  // one of its wounds, in the world, or null
  spot(root, out) { const w = this.L.get(root); if (!w || !w.k) return null; const q = w.u.wP.value[Math.random() * w.k | 0]; return q.w > 0 ? out.set(q.x, q.y, q.z).applyMatrix4(root.matrixWorld) : null; }
  size(root, k) { const w = this.L.get(root); if (w) w.u.wK.value = k; } // repairs close them again
  drop(root) { const w = this.L.get(root); if (w) { this.L.delete(root); for (const m of w.mats) m.dispose(); } }
  update(dt) { for (const [root, w] of this.L) { if (!root.parent) { this.drop(root); continue; } w.t -= dt; w.u.wInv.value.copy(root.matrixWorld).invert(); const H = w.u.wH.value; for (let i = 0; i < w.n; i++) if (H[i] > .1) H[i] = Math.max(.1, H[i] - dt * .16); } }
  // The first hit of a fight must not stall the game while its shader is built.
  prepare(roots) { const g = new THREE.Group(), seen = new Set(); for (const [root, n] of roots) root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !fits(o.material)) return; const k = this.lite ? Math.ceil(n / 2) : n, src = o.material.bare || o.material, key = src.uuid + k; if (seen.has(key)) return; seen.add(key); const m = new THREE.Mesh(o.geometry, skin(src, k, uni(k))); m.receiveShadow = o.receiveShadow; m.castShadow = o.castShadow; g.add(m); }); return g; }
}
