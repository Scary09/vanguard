// Takes every model apart and reports pieces that touch nothing, lights nobody can see, and faces that share a plane (they flicker).
// node tools/dev/audit.mjs [name filter] [-v]
import * as THREE from 'three';
const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => ({ data: new Uint8ClampedArray((c || a) * (d || b) * 4) }) : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 1 }) : () => {}, set: (o, k, v) => (o[k] = v, true) });
globalThis.document ??= { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), addEventListener() {}, getElementById: () => null };
globalThis.window ??= globalThis; globalThis.localStorage ??= { getItem: () => null, setItem() {} }; globalThis.matchMedia ??= () => ({ matches: false }); globalThis.addEventListener ??= () => {};
const M = await import('../../src/models.js'), Kit = M.Kit; let kits = [];
const flip = new THREE.Matrix4().makeScale(-1, 1, 1);
Kit.tap = (kit, geo, m, color, o) => {
  if (!kit.parts) { kit.parts = []; kits.push(kit); }
  const n = kit.calls = (kit.calls || 0) + 1, src = geo.index ? geo.toNonIndexed() : geo;
  for (const mm of o.mirror ? [m, flip.clone().multiply(m)] : [m]) kit.parts.push({ a: src.attributes.position.clone().applyMatrix4(mm).array, color, glow: !!o.glow, n, type: geo.type + (geo.wing ? ":slab" : geo.quads ? ":loft" : ""), side: mm === m ? "" : "m" });
};
const V = (a, i) => [a[i], a[i + 1], a[i + 2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function prep(p) {
  const a = p.a, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < a.length; i++) { lo[i % 3] = Math.min(lo[i % 3], a[i]); hi[i % 3] = Math.max(hi[i % 3], a[i]); }
  p.lo = lo; p.hi = hi; p.c = [0, 1, 2].map(i => (lo[i] + hi[i]) / 2); p.size = Math.hypot(...sub(hi, lo)); p.v = []; const seen = new Set(); for (let i = 0; i < a.length; i += 3) { const k = V(a, i).map(q => q.toFixed(4)).join(); if (!seen.has(k)) { seen.add(k); p.v.push(V(a, i)); } }
  const mid = p.v.reduce((s, q) => [s[0] + q[0] / p.v.length, s[1] + q[1] / p.v.length, s[2] + q[2] / p.v.length], [0, 0, 0]); p.f = []; p.convex = true;
  for (let i = 0; i < a.length; i += 9) { const A = V(a, i), B = V(a, i + 3), C = V(a, i + 6); let n = cross(sub(B, A), sub(C, A)); const l = Math.hypot(...n); if (l < 1e-8 * p.size) continue; n = n.map(q => q / l); if (dot(n, sub(A, mid)) < 0) n = n.map(q => -q); p.f.push({ A, B, C, n, d: dot(n, A), area: l / 2 }); }
  for (const f of p.f) if (p.v.some(q => dot(f.n, q) - f.d > p.size * .004)) { p.convex = false; break; }
}
const sup = (v, d) => { let b = v[0], m = -Infinity; for (const q of v) { const t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (t > m) { m = t; b = q; } } return b; };
function apart(P, Q, eps) { // true when a plane separates the two hulls by more than eps
  let x = sub(P[0], Q[0]); for (let i = 0; i < 90; i++) { const l = Math.hypot(...x); if (l < eps) return false; const d = x.map(q => -q), s = sub(sup(P, d), sup(Q, x)); if (dot(x, s) / l > eps) return true; const e = sub(s, x), g = -dot(x, e) / (dot(e, e) || 1); if (g <= 1e-9) return l > eps; x = [0, 1, 2].map(k => x[k] + Math.min(1, g) * e[k]); } return false;
}
const inside = (p, q, m) => { for (let i = 0; i < 3; i++) if (q[i] < p.lo[i] + m || q[i] > p.hi[i] - m) return false; if (p.convex) { for (const f of p.f) if (dot(f.n, q) - f.d > -m) return false; return true; } if (/Torus|Sphere/.test(p.type)) return false; let c = 0; const dir = [.123, .456, .881]; for (const { A, B, C } of p.f) { const e = sub(B, A), g = sub(C, A), h = cross(dir, g), d = dot(e, h); if (Math.abs(d) < 1e-12) continue; const s = sub(q, A), u = dot(s, h) / d; if (u < 0 || u > 1) continue; const w = cross(s, e), v = dot(dir, w) / d; if (v < 0 || u + v > 1) continue; if (dot(g, w) / d > 0) c++; } return c % 2 === 1; };
const boxes = (p, q, e) => p.lo[0] - e < q.hi[0] && q.lo[0] - e < p.hi[0] && p.lo[1] - e < q.hi[1] && q.lo[1] - e < p.hi[1] && p.lo[2] - e < q.hi[2] && q.lo[2] - e < p.hi[2];
function touch(p, q, eps) { if (!boxes(p, q, eps)) return false; if (p.convex && q.convex) return !apart(p.v, q.v, eps); if (p.convex) [p, q] = [q, p]; for (const v of [q.v[0], q.c]) if (inside(p, v, 0)) return true; if (inside(q, p.v[0], 0)) return true; const T = q.convex ? [q.v] : q.f.map(f => [f.A, f.B, f.C]); for (const f of p.f) for (const t of T) if (!apart([f.A, f.B, f.C], t, eps)) return true; return false; }
const say = p => `#${p.n}${p.side} ${p.type.replace('Geometry', '')} ${p.color}${p.glow ? ' glow' : ''} at ${p.c.map(q => +q.toFixed(1))} size ${sub(p.hi, p.lo).map(q => +q.toFixed(1))}`;
export function audit(name, kit, out, ground) {
  const P = kit.parts; P.forEach(prep); const lo = [0, 1, 2].map(i => Math.min(...P.map(p => p.lo[i]))), hi = [0, 1, 2].map(i => Math.max(...P.map(p => p.hi[i]))), S = Math.hypot(...sub(hi, lo)), eps = Math.min(S * .0025, .6), cell = Math.max(S / 14, 1e-6), grid = new Map(), near = [];
  P.forEach((p, i) => { p.i = i; near[i] = new Set(); for (let x = Math.floor((p.lo[0] - eps) / cell); x <= Math.floor((p.hi[0] + eps) / cell); x++) for (let y = Math.floor((p.lo[1] - eps) / cell); y <= Math.floor((p.hi[1] + eps) / cell); y++) for (let z = Math.floor((p.lo[2] - eps) / cell); z <= Math.floor((p.hi[2] + eps) / cell); z++) { const k = x + ',' + y + ',' + z, l = grid.get(k) || []; for (const j of l) if (boxes(p, P[j], eps)) { near[i].add(j); near[j].add(i); } l.push(i); grid.set(k, l); } });
  const up = P.map((_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  P.forEach((p, i) => { for (const j of near[i]) if (j < i && root(i) !== root(j) && touch(p, P[j], eps)) up[root(i)] = root(j); });
  const G = new Map(); P.forEach((p, i) => { const r = root(i); if (!G.has(r)) G.set(r, []); G.get(r).push(p); }); let L = [...G.values()].sort((a, b) => b.length - a.length || b[0].size - a[0].size); if (ground !== undefined) L = L.filter((g, i) => !i || Math.min(...g.map(p => p.lo[1])) > ground);
  const loose = L.slice(1), dark = [], fight = new Map();
  P.forEach((p, i) => { // lights and small pieces with no surface showing
    const pts = []; for (const f of p.f) { const m = [0, 1, 2].map(k => (f.A[k] + f.B[k] + f.C[k]) / 3); pts.push(m, ...[f.A, f.B, f.C].map(q => [0, 1, 2].map(k => q[k] * .9 + m[k] * .1))); } const N = [...near[i]].map(j => P[j]).filter(q => q.size > p.size * .3); if (N.length && pts.every(q => N.some(o => inside(o, q, 0)))) dark.push(p);
    for (const j of near[i]) { const q = P[j]; if (j > i || p.color === q.color && p.glow === q.glow) continue; let area = 0, at = null; for (const f of p.f) { if (f.area < S * S * 2e-6) continue; for (const g of q.f) { if (dot(f.n, g.n) < .9995 || Math.abs(dot(f.n, g.A) - f.d) > Math.min(S * .00025, .06) || (ground !== undefined && f.n[1] < -.9 && f.A[1] < ground + 1)) continue; let hit = 0, n = 0; for (const [u, v] of [[.33, .33], [.1, .1], [.8, .1], [.1, .8], [.45, .1], [.1, .45], [.45, .45], [.2, .2], [.6, .2], [.2, .6]]) { n++; const x = [0, 1, 2].map(k => f.A[k] + u * (f.B[k] - f.A[k]) + v * (f.C[k] - f.A[k])); const s = [[g.A, g.B], [g.B, g.C], [g.C, g.A]].map(([a, b]) => dot(cross(sub(b, a), sub(x, a)), f.n)); if ((s.every(t => t > 0) || s.every(t => t < 0)) && ![...near[i]].some(k => k !== j && P[k].convex && inside(P[k], [0, 1, 2].map(k2 => x[k2] + f.n[k2] * S * .0004), 0))) { hit++; at = x; } } area += hit / n * f.area; } } if (area > S * S * 6e-6) fight.set(p.n + '-' + q.n, [p, q, area, at]); }
  });
  const uniq = a => a.filter((p, i) => a.findIndex(q => q.n === p.n) === i);
  out.push({ name, n: P.length, S: +S.toFixed(1), loose: loose.map(g => g), dark: uniq(dark.filter(p => p.glow)), hid: uniq(dark.filter(p => !p.glow)).length, fight: [...fight.values()].sort((a, b) => b[2] - a[2]) });
}
export async function models() {
  const C = await import('../../src/crafts.js'), F = await import('../../src/fleet.js'), T = await import('../../src/tyrant.js'), Z = await import('../../src/cities.js'), D = await import('../../src/data.js'), B = await import('../../src/baseplan.js'), H = await import('../../src/homeland.js');
  const L = []; for (const id in M.BUILD) L.push(['ship ' + id, () => M.buildShip(id)]); for (const id in D.BOSSES) L.push(['boss ' + id, () => C.buildBoss(D.BOSSES[id])]);
  L.push(['station', M.buildStation]); for (const v of [0, 1, 2, 3, 4, 5]) L.push(['frigate ' + v, () => M.buildFrigate(v)]);
  for (const f of ['Turret', 'Sam', 'Gen', 'Depot', 'Core', 'Node', 'Reactor']) L.push([f.toLowerCase(), M['build' + f], 0]); for (const f of ['tower', 'stack', 'gate']) L.push(['mega ' + f, () => M.buildMega(f), 0]); 
  for (const f of ['shards', 'domes', 'rail', 'ziggurat', 'refinery', 'city', 'drill']) L.push(['landmark ' + f, () => M.buildLandmark(f), 0]); for (const f of ['repair', 'ammo']) L.push(['drone ' + f, () => M.buildDrone(f)]);
  for (const t of [1, 2, 3]) L.push(['fortress ' + t, () => M.buildFortress(t)], ['dreadnought ' + t, () => M.buildDreadnought(t)]);
  for (const f of ['Truck', 'Silo', 'Radar', 'Uplink']) L.push([f.toLowerCase(), C['build' + f], 0]); for (const f of ['Freighter', 'Platform', 'Mine', 'Transport', 'Missile', 'Arm']) L.push([f.toLowerCase(), () => C['build' + f]()]);
  L.push(['tyrant', T.buildTyrant], ['carrier bare', () => Z.buildMothership({})], ['carrier full', () => Z.buildMothership({ battery: 5, command: 5, drones: 5 })]);
  const RG = await import('../../src/rig.js'); for (const id in D.SHIPS) L.push(['fit ' + id, () => { const g = M.BUILD[id](), base = kits[0], n = kits.length; g.userData.flames ??= []; RG.rig(g, id); kits.length = n; RG.fit(g, id, { gun: 5, missile: 5, hull: 5, engine: 5, flare: 5 }); let c = 1000; for (const k of kits.splice(n)) { for (const p of k.parts) p.n += c; base.parts.push(...k.parts); c += 1000; } }]);
  for (const p of D.PLANETS) { const i = p.missions.findIndex(m => m.base); if (i >= 0) L.push(['base ' + p.id, () => { const pl = B.basePlan(9 + i, p.missions[i].base?.style || p.style || {}); return Z.buildDistrict(pl); }, 1.5]); } L.push(['port', () => H.buildPort(0), 1.5]);
  return L;
}
if (process.argv[1]?.endsWith('audit.mjs')) {
  const want = process.argv[2] && process.argv[2] !== '-v' ? new RegExp(process.argv[2]) : /./, full = process.argv.includes('-v'), out = [];
  for (const [name, f, g] of await models()) { if (!want.test(name)) continue; kits = []; try { f(); } catch (e) { console.log(name, 'FAILED', e.message); continue; } kits.forEach((k, i) => audit(name + (kits.length > 1 ? ' /' + i : ''), k, out, g)); }
  for (const o of out) { console.log(`${o.name}: ${o.n} pieces, loose ${o.loose.length}, dark lights ${o.dark.length}, flicker ${o.fight.length}, buried ${o.hid}`); if (full) { for (const g of o.loose.slice(0, +process.env.N || 14)) console.log('   LOOSE x' + g.length, say(g[0])); for (const p of o.dark.slice(0, +process.env.N || 8)) console.log('   DARK', say(p)); for (const [p, q, a, x] of o.fight.slice(0, 10)) console.log('   FLICKER', a.toFixed(2), 'at', x.map(t => +t.toFixed(1)).join(), '|', say(p), '|', say(q)); } }
}
