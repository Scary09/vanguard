// Collision made from the model itself: the hull is cut into small cells, the inside is filled in, and what you see is what you hit.
import * as THREE from 'three';
const V = THREE.Vector3, cache = new Map(), a = new V(), b = new V(), c = new V(), q = new V(), M = new THREE.Matrix4(), I = new THREE.Matrix4();
export function solidOf(obj, key, cell) {
  if (!key) { let n = 0; obj.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.material?.blending !== THREE.AdditiveBlending) { n++; key ||= o.geometry.uuid; } }); if (!key) return null; key += n; }
  if (cache.has(key)) return cache.get(key); obj.updateMatrixWorld(true); I.copy(obj.matrixWorld).invert(); const L = [], lo = new V(1e9, 1e9, 1e9), hi = new V(-1e9, -1e9, -1e9);
  obj.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible || o.material?.blending === THREE.AdditiveBlending) return; const P = o.geometry.attributes.position, X = o.geometry.index, n = X ? X.count : P.count, m = new THREE.Matrix4().multiplyMatrices(I, o.matrixWorld), T = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a.fromBufferAttribute(P, X ? X.getX(i) : i).applyMatrix4(m); T[i * 3] = a.x; T[i * 3 + 1] = a.y; T[i * 3 + 2] = a.z; lo.min(a); hi.max(a); } L.push(T); });
  cell ||= Math.max(5, Math.max(hi.x - lo.x, hi.y - lo.y, hi.z - lo.z) / 95); lo.addScalar(-cell * 1.5); hi.addScalar(cell * 1.5); const nx = Math.ceil((hi.x - lo.x) / cell), ny = Math.ceil((hi.y - lo.y) / cell), nz = Math.ceil((hi.z - lo.z) / cell), G = new Uint8Array(nx * ny * nz), at = (x, y, z) => x + nx * (y + ny * z);
  for (const T of L) for (let i = 0; i < T.length; i += 9) { a.fromArray(T, i); b.fromArray(T, i + 3); c.fromArray(T, i + 6); const u = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / (cell * .7))); for (let s = 0; s <= u; s++) for (let t = 0; t <= u - s; t++) { const w = (u - s - t) / u, x = a.x * w + (b.x * s + c.x * t) / u, y = a.y * w + (b.y * s + c.y * t) / u, z = a.z * w + (b.z * s + c.z * t) / u; G[at((x - lo.x) / cell | 0, (y - lo.y) / cell | 0, (z - lo.z) / cell | 0)] = 1; } }
  const st = [0]; G[0] = 2; while (st.length) { const k = st.pop(), x = k % nx, y = (k / nx | 0) % ny, z = k / (nx * ny) | 0; if (x && !G[k - 1]) G[k - 1] = 2, st.push(k - 1); if (x < nx - 1 && !G[k + 1]) G[k + 1] = 2, st.push(k + 1); if (y && !G[k - nx]) G[k - nx] = 2, st.push(k - nx); if (y < ny - 1 && !G[k + nx]) G[k + nx] = 2, st.push(k + nx); const s = nx * ny; if (z && !G[k - s]) G[k - s] = 2, st.push(k - s); if (z < nz - 1 && !G[k + s]) G[k + s] = 2, st.push(k + s); }
  for (let i = 0; i < G.length; i++) G[i] = G[i] === 2 ? 0 : 1; const S = { G, nx, ny, nz, cell, lo, hi, r: Math.max(lo.length(), hi.length()) }; if (key) cache.set(key, S); return S;
}
const full = (S, x, y, z) => { x = Math.floor((x - S.lo.x) / S.cell); y = Math.floor((y - S.lo.y) / S.cell); z = Math.floor((z - S.lo.z) / S.cell); return x >= 0 && y >= 0 && z >= 0 && x < S.nx && y < S.ny && z < S.nz && S.G[x + S.nx * (y + S.ny * z)] === 1; };
// p in the model's own space. Fills out with the way out and out.d with how far that is.
export function solidHit(S, p, pad, out) {
  const { x, y, z } = p; if (x < S.lo.x - pad || y < S.lo.y - pad || z < S.lo.z - pad || x > S.hi.x + pad || y > S.hi.y + pad || z > S.hi.z + pad) return false;
  if (!full(S, x, y, z) && !(pad && (full(S, x + pad, y, z) || full(S, x - pad, y, z) || full(S, x, y + pad, z) || full(S, x, y - pad, z) || full(S, x, y, z + pad) || full(S, x, y, z - pad)))) return false; if (!out) return true;
  let h = S.cell * 1.5; out.set(0, 0, 0); for (let k = 0; k < 6 && out.lengthSq() < .5; k++, h *= 1.7) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) if ((i || j || l) && !full(S, x + i * h, y + j * h, z + l * h)) out.add(q.set(i, j, l).normalize());
  if (out.lengthSq() < .01) out.set(0, 1, 0); out.normalize(); let d = 0; while (d < 160 && solidHit(S, q.copy(p).addScaledVector(out, d), pad)) d += S.cell * .5; out.d = d; return true;
}
const J = new THREE.Matrix4(), w = new V();
// the same test for anything standing in the world, wherever it is turned
export function bodyHit(obj, S, p, pad, out) { const m = obj.matrixWorld, e = m.elements, k = obj.scale.x, dx = p.x - e[12], dy = p.y - e[13], dz = p.z - e[14]; if (dx * dx + dy * dy + dz * dz > (S.r * k + pad) ** 2) return false; if (!solidHit(S, w.copy(p).applyMatrix4(J.copy(m).invert()), pad / k, out)) return false; if (out) { out.d *= k; const d = out.d; out.transformDirection(m); out.d = d; } return true; }
