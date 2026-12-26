// Damage you can see on the big ships: torn plates that keep burning, guns and hull sections that come off, engines that go dark.
// None of it decides the story. It stays where you put it.
import * as THREE from 'three';
import { sfx } from './audio.js';
import { Kit, box, cyl, cached, glowSprite, buildTurret, buildSam } from './models.js';
const V = THREE.Vector3, Y = new V(0, 1, 0), _a = new V(), _b = new V(), rand = (a, b) => a + Math.random() * (b - a), MAX = 14;
const gash = i => cached('gash' + i, () => { const k = new Kit(.1), r = n => ((i + 1) * 37 + n * 53) % 17 / 17; for (let n = 0; n < 9; n++) { const a = n * .7 + r(n), d = 6 + r(n + 3) * 5; k.add(box(3 + r(n) * 4, 1.4, 7 + r(n + 5) * 5), n % 3 ? '#15100d' : '#33241b', { p: [Math.cos(a) * d, r(n + 1) * 2.4, Math.sin(a) * d], r: [Math.sin(a) * .6, -a, -Math.cos(a) * .6] }); } k.add(cyl(6.5, 5, 1.4, 9), '#ff5a18', { p: [0, -.2, 0], glow: true }).add(box(1.2, 5, 1.2), '#241a15', { p: [3, 1.6, 1], r: [.5, 0, .4] }).add(box(1, 6, 1), '#241a15', { p: [-3, 1.4, -2], r: [-.4, 0, -.5] }); return k.build(); });
const block = () => cached('section', () => { const k = new Kit(.06, 2); k.add(box(20, 7, 26), '#4b4e52', { p: [0, 2, 0] }).add(box(22, 3, 28), '#202224', { p: [0, -1, 0] }).add(box(13, 3, 19), '#6a6d70', { p: [0, 6.4, 0] }); for (let i = 0; i < 5; i++) k.add(box(15, .8, 1.6), '#ff8a3a', { p: [0, 8.1, -7 + i * 3.5], glow: true }); for (const z of [-9, 9]) k.add(cyl(1.6, 1.8, 6, 8), '#8a5a34', { p: [8.4, 6, z], mirror: true }); return k.build(); });
const local = (k, p) => new V().copy(p).sub(k.pos).applyAxisAngle(Y, -k.yaw), worldOf = (k, l, out) => out.copy(l).applyAxisAngle(Y, k.yaw).add(k.pos);
// puts live guns and breakable sections on a ship
export function arm(c, k) {
  const U = k.obj.userData; k.parts = []; for (const g of U.guns || []) { const e = c.mount(k, g, 'flak', g[1] < 0 ? buildSam() : buildTurret(), 9); e.hull = k; k.parts.push(e); }
  for (const n of (U.nodes || []).filter(n => n[1] < 100)) { const e = c.mount(k, n, 'section', block(), 6); e.hull = k; k.parts.push(e); } return k;
}
export const partsLeft = c => { let n = 0, a = 0; for (const k of c.caps) if (k.parts && k.alive) { a += k.parts.length; n += k.parts.filter(e => e.alive).length; } return [a - n, a]; };
export function gouge(c, k, pos, n) { // enough hits in one ship and a plate goes
  c.fx.sparks(pos, 5, '#ffb070', 50, 1.6); if ((k.gz = (k.gz || 0) + n) < 60) return; k.gz = 0; tear(c, k, pos, 1);
}
export function tear(c, k, pos, size) {
  const F = k.fires ||= [], l = local(k, pos), s = k.obj.scale.x; if (F.some(f => f.l.distanceTo(l) < 16)) { c.fx.explode(pos, 1.1); return; }
  const o = gash(F.length % 5); o.position.copy(l).divideScalar(s); if (k.obj.rotation.z || k.obj.rotation.x) o.position.y -= 1; o.scale.setScalar(size); const [hx, hy] = k.box; if (Math.abs(l.y) < hy * s * .35 && Math.abs(l.x) > hx * s * .5) o.rotation.z = l.x > 0 ? -1.4 : 1.4; else if (l.y < 0) o.rotation.x = Math.PI; o.add(glowSprite('#ff6a2a', 34, .55)); k.obj.add(o); F.push({ l, o, t: Math.random(), s: size }); if (F.length > MAX) { const f = F.shift(); f.o.removeFromParent(); }
  c.fx.explode(pos, 1.6 * size); c.fx.sparks(pos, 26, '#ffc080', 90, 2.6); sfx('bigboom', Math.max(.25, .8 - pos.distanceTo(c.p.pos) / 2600)); k.torn = (k.torn || 0) + 1;
  if (k.torn === 3) c.radio(c.cr?.m?.alive ? 'Sergeant Miller' : 'Bridge', "You've opened it up! It's burning!"); else if (k.torn === 8) c.radio('Bridge', "That whole side's coming off! Keep hitting it!"); else if (k.torn === 12) dark(c, k);
}
const dark = (c, k) => { if (k.engines?.length) return; const f = k.obj.userData.flames?.find(f => f.visible); if (!f) return; f.visible = false; worldOf(k, _a.copy(f.position).multiplyScalar(k.obj.scale.x), _b); c.fx.blast(_b, 2.4); sfx('quake', .5); c.shake = Math.max(c.shake, .5); c.radio('Bridge', 'One of its engines just went dark!'); };
export function partKill(c, e) { // a gun or a section comes off
  const k = e.hull; if (!k) return; tear(c, k, e.pos, e.kind === 'section' ? 1.7 : 1.1); const q = e.pos.clone(), o = e.kind === 'section' ? block() : gash(2); o.scale.setScalar(.7 * k.obj.scale.x); o.position.copy(q); c.scene.add(o); const v = q.clone().sub(k.pos).setLength(38).add(_a.set(rand(-12, 12), 26, rand(-12, 12))), w = [rand(-2, 2), rand(-2, 2)]; let t = 0;
  c.anims.push(dt => { t += dt; v.y -= (c.space ? 0 : 26) * dt; o.position.addScaledVector(v, dt); o.rotation.x += w[0] * dt; o.rotation.z += w[1] * dt; if (t < 5) { c.fx.trail(o.position, '#ff7a2a', 9, .5); if (Math.random() < dt * 14) c.fx.puff(o.position, 9, '#2a2422', 1.6, .5); } if (t < 7) return false; c.scene.remove(o); return true; });
  if (e.kind === 'section') { for (let i = 1; i < 5; i++) c.after(i * .22, () => { worldOf(k, _a.copy(e.off).add(_b.set(rand(-26, 26), rand(-4, 8), rand(-34, 34))), _b); c.fx.explode(_b, rand(1, 2)); sfx('boom', .6); }); c.shake = Math.max(c.shake, .35); const [n, a] = partsLeft(c); if (n === a) c.panic([['Bridge', "That's the last gun on that ship!", .3], [c.cr?.m?.alive ? 'Sergeant Miller' : 'Bridge', "Its guns are gone! Get in close!", .8]]); else if (!k.told) { k.told = 1; c.radio('Bridge', "A whole section's come away! Stay on it!"); } dark(c, k); }
}
export function burnHull(c, k, dt) { for (const f of k.fires) { if ((f.t -= dt) > 0) continue; f.t = rand(.06, .14); worldOf(k, f.l, _a); c.fx.trail(_a, '#ff7a2a', 13 * f.s, .5); if (Math.random() < .4) c.fx.puff(_a.add(_b.set(rand(-4, 4), 4, rand(-4, 4))), 15 * f.s, '#26201d', 2.6, .5); if (Math.random() < .01) c.fx.explode(_a, .8); } }
