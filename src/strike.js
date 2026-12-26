// Calling an airstrike: hold the button and keep the nose on a ground target while the laser paints it.
// Once it is locked a frigate drops in far above the altitude limit, beyond the target, and fires down on it, following it if it moves. Let go early and nothing is spent.
import * as THREE from 'three';
import { sfx } from './audio.js';
import { buildFrigate, glowSprite, setThrust } from './models.js';
import { buildMissile } from './crafts.js';
import { lens } from './post.js';
const V = THREE.Vector3, _a = new V(), _b = new V(), Y = new V(0, 1, 0), LOCK = 1.3, BIG = 9, HIGH = 300, BACK = 2000, FIRST = 2.9, GAP = .42, SHOTS = 6, clamp = THREE.MathUtils.clamp, rand = (a, b) => a + Math.random() * (b - a);
export const targets = c => c.ents.filter(e => e.team === 'e' && e.ground && e.alive && !e.invuln && e.kind !== 'mine');
export function aimStrike(c, dt) { // while the button is down; true once the target is locked
  const p = c.p, P = c.paint ||= { t: 0, k: 0, e: null }; P.t += dt;
  if (P.e && (!P.e.alive || P.e.invuln)) { P.e = null; P.k = 0; } if (P.e && p.fwd.angleTo(_a.copy(P.e.pos).sub(p.pos)) > .5) { if ((P.lost = (P.lost || 0) + dt) > .7) { P.e = null; P.k = 0; P.lost = 0; } } else P.lost = 0;
  let best = P.e ? p.fwd.angleTo(_a.copy(P.e.pos).sub(p.pos)) - .16 : .3, e = P.e; // the one nearest the nose, without flickering between two
  for (const o of targets(c)) { _a.copy(o.pos).sub(p.pos); const d = _a.length(), a = p.fwd.angleTo(_a); if (d < 1900 && a < best) { best = a; e = o; } }
  if (e !== P.e) { P.e = e; P.k = 0; if (e) sfx('tick', .8); } if (!e) return false;
  P.k = Math.min(1, P.k + dt / LOCK); _a.set(0, -2, -30).applyQuaternion(p.obj.quaternion).add(p.pos); c.fx.ray(_a, e.pos, .22 + P.k * .3, P.k < 1 ? '#ff3a24' : '#ffffff', .04, .4 + P.k * .3); c.fx.flash(e.pos, 14 + P.k * 26, '#ff5a3a', .06);
  if ((P.b = (P.b || 0) - dt) <= 0) { P.b = .26 - P.k * .18; sfx('tick', .4 + P.k * .4); } return P.k >= 1;
}
const moving = e => !!e.move || e.kind === 'truck' || e.vel?.lengthSq() > 16;
export const endStrike = c => { const P = c.paint; c.paint = null; return P; };

export function startStrike(c, e) { // it arrives beyond the target, side on to you, so you can watch it work
  const p = c.p, at = e.pos.clone(), away = _a.copy(at).sub(p.pos).setY(0).normalize().clone(), side = new V(-away.z, 0, away.x), W = c.world, base = at.clone().addScaledVector(away, BACK); base.y = W.top + HIGH; // out of reach: nobody down here can fly up to it
  const obj = buildFrigate(1); obj.scale.setScalar(BIG); obj.visible = false; obj.rotation.y = Math.atan2(-side.x, -side.z); c.scene.add(obj); c.salvo = { M: [], chase: moving(e), t: 0, e, at, side, base, obj, i: 0, L: [] };
}
export function flyStrike(c, dt, dmg) {
  const J = c.salvo, p = c.p, o = J.obj; J.t += dt; if (J.e.alive) J.at.copy(J.e.pos);
  const t = J.t - .7, end = FIRST + SHOTS * GAP + .5; if (t > 0) { // light speed in, a slow pass, light speed out
    if (!o.visible) { o.visible = true; sfx('jump'); } const k = clamp(t / .9, 0, 1), u = J.t > end ? (J.t - end) ** 2 * 1500 : 0; o.position.copy(J.base).addScaledVector(J.side, -5200 * (1 - k) ** 3 - 220 + t * 46 + u); o.scale.z = BIG * (1 + (1 - k) * 7 + Math.min(5, u / 300)); o.rotation.z = Math.sin(J.t) * .03 + (1 - k) ** 2 * .5 + Math.min(.35, u / 2600); o.rotation.x = Math.min(.12, u / 9000); setThrust(o, u ? 1.8 : 1);
    if (k >= 1 && !J.on) { J.on = 1; c.fx.flash(o.position, 1500, '#cfe4ff', .5); c.fx.ring(o.position, 900, 1.5, '#cfe4ff', true); lens.wave(o.position, .8, 1.3); sfx('sonic', .8); sfx('quake', .6); c.shake = Math.max(c.shake, .45); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; c.fx.smoke.emit(o.position.x + Math.cos(a) * 620, o.position.y - 230, o.position.z + Math.sin(a) * 420, Math.cos(a) * 420, -14, Math.sin(a) * 420, c.fx.haze ||= new THREE.Color('#aeb6bd'), .2, 130, 420, 4, .55); } } // the sky is pushed out from under it
    if (u > 9000) { c.scene.remove(o); c.fx.flash(o.position, 900, '#cfe4ff', .3); J.gone = 1; }
  }
  if (J.t < FIRST + (J.chase ? 5 : SHOTS) * GAP) { c.fx.ray(_a.copy(J.at).setY(J.at.y + 4), J.on ? _b.copy(o.position) : _b.copy(J.at).setY(J.at.y + 900), 1.3, '#ff3a24', .04); }
  if (J.chase) { // out of the launch cells, up, over, and down after whatever you painted. Spares go for its neighbours
    while (J.i < SHOTS && J.t > FIRST - .5 + J.i * .3) { const i = J.i++, near = i > 1 ? targets(c).filter(e => e !== J.e && moving(e) && e.pos.distanceTo(J.at) < 420).sort((a, b) => a.pos.distanceTo(J.at) - b.pos.distanceTo(J.at)) : [], m = new V((i % 2 ? 1 : -1) * 6, -8, -14 + (i >> 1) * 5).multiplyScalar(BIG).applyQuaternion(o.quaternion).add(o.position), obj = buildMissile(2); obj.scale.setScalar(5.5); obj.add(glowSprite('#ffb06a', 9)); c.scene.add(obj); J.M.push({ e: near[(i - 2) % Math.max(1, near.length)] || J.e, pos: m, dir: new V(rand(-.3, .3), -.35, rand(-.3, .3)).addScaledVector(J.side, i % 2 ? 1 : -1).normalize(), v: 90, t: 0, obj }); c.fx.flash(m, 320, '#ffd9a0', .16); c.fx.puff(m, 60, '#b9b4ac', 1.6, .5); sfx('missile', .9); }
    for (const m of J.M) { m.t += dt; if (!m.e.alive) m.e = J.e.alive ? J.e : targets(c).filter(e => e.pos.distanceTo(m.pos) < 700 && moving(e))[0] || m.e; const T = m.e.alive ? m.e.pos : m.last || J.at; (m.last ||= new V()).copy(T); m.v = Math.min(1050, m.v + 800 * dt); _a.copy(T); if (m.e.alive && m.e.vel) _a.addScaledVector(m.e.vel, Math.min(1.2, m.pos.distanceTo(T) / m.v)); _a.sub(m.pos); const d = _a.length(), an = m.dir.angleTo(_a.normalize()); if (m.t > .45 && an > .001) m.dir.lerp(_a, clamp((3 + m.t * 3.2) * dt / an, 0, 1)).normalize(); m.pos.addScaledVector(m.dir, m.v * dt); m.obj.position.copy(m.pos); m.obj.quaternion.setFromUnitVectors(_b.set(0, 0, 1), m.dir); c.fx.trail(m.pos, '#ffb06a', 22, .3); c.fx.puff(_b.copy(m.pos).addScaledVector(m.dir, -8), 7, '#c9c4ba', 1.3, .5); if (d < m.v * dt + 16 || m.t > 9) { m.done = 1; c.scene.remove(m.obj); hit(c, m.pos.clone(), dmg, 16); } }
    J.M = J.M.filter(m => !m.done);
  } else while (J.i < SHOTS && J.t > FIRST + J.i * GAP) { const i = J.i++, m = new V((i % 2 ? 1 : -1) * 5, -9, i % 4 < 2 ? -40 : -20).multiplyScalar(BIG).applyQuaternion(o.quaternion).add(o.position); J.L.push({ from: m, t: 0, off: i ? new V(rand(-12, 12), 0, rand(-12, 12)) : new V() }); c.fx.flash(m, 420, '#ffd9a0', .14); sfx('siege', clamp(1.1 - m.distanceTo(p.pos) / 7000, .35, .9)); }
  for (const s of J.L) { s.t += dt; const u = s.t / .55, to = _b.copy(J.at).add(s.off); if (u < 1) { _a.lerpVectors(s.from, to, u); c.fx.ray(_a, s.from.clone().lerp(to, Math.max(0, u - .3)), 6, '#ffd9a0', .04); continue; } s.done = 1; hit(c, to.clone(), dmg); }
  J.L = J.L.filter(s => !s.done); if (J.gone && !J.M.length) c.salvo = null;
}
function hit(c, q, dmg, wide = 60) {
  const p = c.p, near = q.distanceTo(p.pos); c.fx.blast(q, 1.7); c.fx.shock(q, 90, .5, '#ffcf9a'); sfx('bigboom', clamp(1.2 - near / 1600, .3, 1)); sfx('quake', clamp(1 - near / 1400, .15, .9)); c.shake = Math.max(c.shake, clamp(1.2 - near / 700, .15, 1.2)); c.jolt = Math.max(c.jolt, clamp(1 - near / 500, 0, 1));
  if (near < 110) { p.vel.add(_a.copy(p.pos).sub(q).normalize().multiplyScalar(140)); c.hurt(p.st.hull * .25 * (1 - near / 150), q, true); }
  for (const e of [...c.ents]) if (e.team === 'e' && e.ground && e.alive && !e.invuln && e.pos.distanceTo(q) < wide + e.r) c.damage(e, dmg, true);
}
export const dropStrike = c => { if (c.salvo?.obj) c.scene.remove(c.salvo.obj); for (const m of c.salvo?.M || []) c.scene.remove(m.obj); c.salvo = null; };
