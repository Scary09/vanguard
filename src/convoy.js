// The convoy: seven trucks leave the depot, drive through the streets, out of the city and along a lit road to a tunnel in the hills.
import * as THREE from 'three';
import { BASE_POS } from './world.js';
import { Kit, box, cached, buildTurret } from './models.js';
import { buildTruck } from './crafts.js';
import { sfx } from './audio.js';
const V = THREE.Vector3, _a = new V(), _b = new V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), rand = (a, b) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp;
// streets run at 80 + 160k; the last leg leaves the city and climbs to the tunnel
const ROUTE = [[-560, -400], [-560, 240], [-240, 240], [-240, 560], [80, 560], [80, 1080], [180, 1400], [180, 1680]], turn = ([x, z], k) => k === 0 ? [x, z] : k === 1 ? [z, -x] : k === 2 ? [-x, -z] : [-z, x];

const portal = () => cached('portal', () => { // a blast door in a concrete bunker, dug into the hill
  const k = new Kit(.03, 2), C = '#5c5850', D = '#33312d'; k.add(box(30, 62, 130), C, { p: [44, 24, 60], mirror: true }).add(box(118, 26, 130), C, { p: [0, 56, 60] }).add(box(60, 60, 4), '#050506', { p: [0, 16, 60] }).add(box(134, 6, 10), D, { p: [0, 70, -4] });
  for (const s of [-1, 1]) k.add(box(8, 66, 34), D, { p: [s * 66, 24, -8], r: [0, s * .5, 0] }).add(box(1.6, 40, 1.6), '#ff7a3a', { p: [s * 28, 20, -5.6], glow: true }); k.add(box(56, 2, 1.6), '#ff7a3a', { p: [0, 41, -5.6], glow: true });
  for (let i = 0; i < 7; i++) k.add(box(5, 7, 1), i % 2 ? '#d8a032' : '#17171a', { p: [-24 + i * 8, 49, -5.4] }); for (let i = 0; i < 4; i++) k.add(box(52, 1.4, 1.4), '#ffcf90', { p: [0, 40, 6 + i * 13], glow: true }); k.add(box(6, 22, 6), D, { p: [40, 80, 30] }).add(box(1, 1, 1), '#ff3a2a', { p: [40, 92, 30], s: 3, glow: true });
  return k.build();
});

export function convoyIn(c, S) {
  const W = c.world, B = BASE_POS, H = (x, z) => W.heightAt(x, z), gas = W.gas;
  // leave by whichever side of the city has the flattest, emptiest ground
  let best = 0, bs = 1e9; for (let k = 0; k < 4; k++) { let s = 0, was = null; for (let i = 0; i < 26; i++) { const [x, z] = turn([80 + (i > 6 ? Math.min(1, (i - 6) / 12) * 100 : 0), 900 + i * 32], k), y = H(B.x + x, B.z + z); if (was !== null) s += Math.abs(y - was); was = y; if (W.tower(B.x + x, y + 6, B.z + z, 40, true)) s += 400; if (y <= W.level + 1 && W.sea) s += 60; } if (s < bs) { bs = s; best = k; } }
  const pts = (gas ? ROUTE.slice(0, 5).concat([[80, 900]]) : ROUTE).map(p => turn(p, best)).map(([x, z]) => [B.x + x, B.z + z]), seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, z] = pts[i], l = Math.hypot(x - a, z - b); seg.push([L, l, a, b, (x - a) / l, (z - b) / l]); L += l; }
  const at = (s, o) => { s = clamp(s, 0, L); const q = seg.find(g => s <= g[0] + g[1]) || seg.at(-1), u = s - q[0]; return o.set(q[2] + q[4] * u, 0, q[3] + q[5] * u); };
  const road = (s, o) => { at(s - 11, o); const x = o.x, z = o.z; at(s + 11, o); o.set((x + o.x) / 2, 0, (z + o.z) / 2); o.y = H(o.x, o.z); return o; }; // corners are rounded off
  // The road never climbs or drops steeply: dips and trenches are bridged.
  const N = Math.ceil((L + 140) / 10), grade = Array.from({ length: N }, (_, i) => road(Math.min(L, i * 10), _b).y); for (let i = 1; i < N; i++) grade[i] = Math.max(grade[i], grade[i - 1] - 1.5); for (let i = N - 2; i >= 0; i--) grade[i] = Math.max(grade[i], grade[i + 1] - 1.5);
  const lvl = s => { const k = Math.min(N - 1.001, Math.max(0, s / 10)), i = k | 0; return grade[i] + (grade[i + 1] - grade[i]) * (k - i); }, lift = s => (lvl(s - 20) + lvl(s - 8) + lvl(s + 8) + lvl(s + 20)) / 4;
  S.s0 = W.plan?.city === false ? 0 : L - 1130; S.L = []; S.len = L; S.gone = 0; S.v = 34; S.end = road(L, new V()).clone(); S.end.y += 30;
  if (!gas) { // the road out: a surface that follows the ground, with lamps so you can read where it goes
    const s0 = S.s0, n = Math.ceil(L / 19), pos = [], idx = [], posts = []; for (let i = 0; i <= n; i++) { const s = L * i / n, p = road(s, new V()), open = s >= s0, up = lift(s) - p.y > 1.6, d = road(s + 6, _a).clone().sub(road(s - 6, new V())).setY(0).normalize(), sx = -d.z, sz = d.x; for (let j = -3; j <= 3; j++) { const q = Math.max(-2, Math.min(2, j)), x = p.x + sx * q * 7, z = p.z + sz * q * 7; pos.push(x, (open ? Math.max(H(x, z), lift(s) - 1) : lift(s) - 1) + 1.1 - (q === j ? 0 : 6), z); } if (open && i % 3 === 0) for (const k of [-1, 1]) { const x = p.x + sx * 18 * k, z = p.z + sz * 18 * k; posts.push([x, H(x, z), z]); } if (i && (open || up)) for (let j = 0; j < 6; j++) { const a = (i - 1) * 7 + j, b = i * 7 + j; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const r = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#2b2927', roughness: .95, side: THREE.DoubleSide })); r.receiveShadow = true; c.scene.add(r);
    const post = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 9, 1), new THREE.MeshStandardMaterial({ color: '#3a3835' }), posts.length), lamp = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 1.4, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb45c').multiplyScalar(2.2) }), posts.length); posts.forEach(([x, y, z], i) => { post.setMatrixAt(i, _m.makeTranslation(x, y + 4, z)); lamp.setMatrixAt(i, _m.makeTranslation(x, y + 9, z)); }); c.scene.add(post, lamp);
    { const line = Array.from({ length: 110 }, (_, i) => road(s0 + (L + 60 - s0) * i / 109, new V()).clone()), p = new V(), sc = new V(), zero = new THREE.Matrix4().makeScale(0, 0, 0); W.group.traverse(o => { if (!o.isInstancedMesh || o.count > 6000) return; let hit = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); _m.decompose(p, _q, sc); if (p.y > S.end.y + 400) continue; for (const q of line) if ((q.x - p.x) ** 2 + (q.z - p.z) ** 2 < 900) { o.setMatrixAt(i, zero); hit++; break; } } if (hit) o.instanceMatrix.needsUpdate = true; }); } // nobody builds a road through a boulder
    const P = portal(), e = road(L, new V()), d = _a.copy(e).sub(road(L - 40, new V())).setY(0).normalize(); P.position.set(e.x, lift(L) - 2, e.z); P.rotation.y = Math.atan2(d.x, d.z); c.scene.add(P); W.towers.push({ x: e.x + d.x * 75, z: e.z + d.z * 75, r: 66, top: P.position.y + 72, s: 1, kind: 'portal' });
  }
  const n = 7; for (let i = 0; i < n; i++) {
    const gun = i === 0 || i === n - 1, e = c._ground('truck', pts[0][0], pts[0][1], buildTruck, 6); e.s = 270 - i * 45; e.label = gun ? 'GUN TRUCK' : 'SUPPLY TRUCK'; e.obj.scale.setScalar(1.25); e.r *= 1.15; e.obj.rotation.order = 'YXZ'; e.last = new V(); S.L.push(e);
    let t = null; if (gun) { e.hp = e.max *= 1.5; const g = buildTurret(); g.scale.setScalar(.62); g.position.set(0, 10, 7); e.obj.add(g); t = c.target('turret', g, e.pos.clone()); t.label = 'TRUCK GUN'; t.mount = { yaw: 0 }; t.loot = null; t.hp = t.max *= .6; }
    e.move = (e, dt) => {
      if (S.t < 2.5) dt = 0; e.s += S.v * dt; const p = road(e.s, e.pos), y0 = lift(e.s - 9), y1 = lift(e.s + 9); road(e.s + 9, _a); road(e.s - 9, _b); const yaw = Math.atan2(_b.x - _a.x, _b.z - _a.z); if (dt) e.vel.copy(p).sub(e.last).multiplyScalar(1 / dt).setY(0).clampLength(0, 60); e.last.copy(p); const y = lift(e.s) + (e.s > S.s0 ? 1.4 : 0);
      e.obj.position.set(p.x, y, p.z); e.obj.rotation.set(Math.atan2(y1 - y0, 18), yaw, 0); p.y = y + 7; if (dt && Math.random() < dt * 9) c.fx.puff(_a.set(_b.x, y + 1, _b.z), 5, c.fx.dust, 1.1, .4); if (t) { t.pos.set(p.x, y + 20, p.z); t.mount.yaw = yaw; t.vel.copy(e.vel); }
      if (e.s >= L + 26) { e.alive = false; if (t) t.alive = false; c.scene.remove(e.obj); S.gone++; c.radio('Bridge', S.gone === 1 ? "One of the trucks made it to the tunnel." : 'Another one got into the tunnel.'); sfx('deny'); }
    };
    if (t) t.move = () => { if (!e.alive && t.alive) t.alive = false; };
  }
  S.t = 0; S.n0 = n; c.mark = S.end; c.markT = 'TUNNEL'; c.radio('Bridge', "Seven trucks, leaving the depot. There's guns front and back. They're heading for that tunnel in the hills."); sfx('radio'); c.after(3, () => c.phase === 'play' && c.squad(['scout', 'scout'], undefined, 1200, true));
}
export function convoyRun(c, S, dt) {
  S.t += dt; const L = S.L.filter(e => e.alive), dead = S.n0 - S.gone - L.length; if (dead && !S.run) { S.run = 1; S.v = 41; c.radio('Bridge', "That got their attention, they're speeding up!"); } if (!S.out && L.length && L[0].s > S.len - 900) { S.out = 1; c.radio('Bridge', "They're out of the city. It's open road from here, they've got no cover."); }
  if (L.length) return false; c.mark = null; c.markT = ''; if (S.gone > 2) { c.radio('Bridge', `${S.gone} got through. Expect that cargo to come back at you.`); c.squad(['fighter', 'fighter', c.lvl > 2 ? 'gunship' : 'scout']); } else c.radio('Bridge', S.gone ? "That's most of them. That'll do." : "None of them got to the tunnel. Not one."); return true;
}
export const convoyGoal = S => { const L = S.L.filter(e => e.alive), k = Math.max(0, (S.len - (L[0]?.s ?? 0)) / S.v); return [{ t: `Destroy the convoy: ${S.n0 - S.gone - L.length}/${S.n0}`, clock: `${Math.floor(k / 60)}:${String(Math.floor(k % 60)).padStart(2, '0')}`, hot: k < 20 }]; };
