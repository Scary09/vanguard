// The last ordinary shift. Major Reyes flies ahead, checks the buoys and teaches you everything you will need by tonight.
import * as THREE from 'three';
import { Kit, box, cyl, cached, setThrust } from './models.js';
import { buildFreighter } from './crafts.js';
import { animate } from './rig.js';
import { isTouch } from './input.js';
import { input } from './input.js';
import { sfx } from './audio.js';
import { save } from './save.js';
const V = THREE.Vector3, _t = new V(), _u = new V(), _w = new V(), clamp = THREE.MathUtils.clamp, damp = (k, dt) => 1 - Math.exp(-k * dt), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const REYES = 'Major Reyes', MILLER = 'Sergeant Miller';
export const say = (c, t, who, line, foe) => c.after(t, () => c.phase === 'play' && c.radio(who, line, foe));

// Fly an aircraft by hand towards a point. Used for everyone who has somewhere to be.
export function steer(c, f, to, spd, dt, turn = 1.7) {
  _t.copy(to).sub(f.pos); const d = Math.max(1, _t.length()); _t.divideScalar(d); const rk = c.world.rock?.(f.pos, 60); if (rk) _t.addScaledVector(_u.copy(f.pos).sub(rk.p).normalize(), 1.2).normalize();
  const dy = wrap(Math.atan2(-_t.x, -_t.z) - f.yaw), dp = Math.asin(clamp(_t.y, -1, 1)) - f.pitch; f.yr += (clamp(dy * 2.4, -turn, turn) - f.yr) * damp(4, dt); f.yaw = wrap(f.yaw + f.yr * dt); f.pitch = clamp(f.pitch + clamp(dp * 2.2, -turn, turn) * dt, -1.3, 1.3); f.roll += (clamp(f.yr * 1.2, -1.2, 1.2) - f.roll) * damp(4, dt);
  f.fwd.set(-Math.sin(f.yaw) * Math.cos(f.pitch), Math.sin(f.pitch), -Math.cos(f.yaw) * Math.cos(f.pitch)); f.vel.lerp(_u.copy(f.fwd).multiplyScalar(spd), damp(2.4, dt)); f.pos.addScaledVector(f.vel, dt); f.obj.position.copy(f.pos); f.obj.rotation.set(f.pitch, f.yaw, f.roll); animate(f.obj, dt, clamp(-f.yr, -1, 1), clamp(dp * 2, -1, 1), spd > 150 ? 1 : 0, 0); setThrust(f.obj, spd / 130); return d;
}
// The two people beside you. They stay the same two aircraft through the whole opening.
export function crew(c) {
  if (c.cr) return c.cr; const r = c.wingman(1, REYES), m = c.wingman(0, MILLER); return c.cr = { r, m };
}
const buildBuoy = () => cached('buoy', () => { const k = new Kit(.06); k.add(cyl(5, 7, 16, 8), '#6b6d69', {}).add(cyl(7.6, 7.6, 2, 8), '#2a2b2b', { p: [0, 4, 0] }).add(cyl(1, 1.6, 26, 6), '#2a2b2b', { p: [0, 20, 0] }).add(box(3, 3, 3), '#7fe0ff', { p: [0, 34, 0], glow: true }).add(cyl(4, 2, 8, 8), '#2a2b2b', { p: [0, -11, 0] }); for (const s of [-1, 1]) { k.add(box(26, .8, 10), '#1d2c3a', { p: [s * 20, 0, 0] }).add(box(28, 1.4, 1.4), '#454746', { p: [s * 18, 0, 0] }); for (let i = 0; i < 4; i++) k.add(box(.8, 1.4, 10), '#454746', { p: [s * (9 + i * 7), 0, 0] }); } k.add(box(1.2, 10, 1.2), '#b9782f', { p: [0, 0, 6.6] }); return k.build(); });
const A = new V(220, 60, 520), B = new V(-620, 150, -720), H = new V(480, -30, -1350);
function field(c) { if (c.buoys) return; c.buoys = [A, B].map((p, i) => { const o = buildBuoy(); o.position.copy(p); o.scale.setScalar(1.5); o.rotation.y = i * 1.3 + .4; c.scene.add(o); return o; }); }
const mark = (c, p, t) => { c.mark = p; c.markT = t || ''; }, near = c => c.cr.r.pos.distanceTo(c.p.pos);
// Reyes leads: he matches your speed and holds a place in front of you on the way to where he is going, and waits if you wander off.
const lead = (c, to, dt, gap = 130) => { const r = c.cr.r; _w.copy(to).sub(c.p.pos).normalize(); const on = _u.copy(r.pos).sub(c.p.pos).dot(_w), far = near(c) > 700; return steer(c, r, to, clamp(c.p.speed + (gap - on) * .9, far ? 60 : 80, 360), dt); };
const hold = (c, f, dt, fwd, spd, turn) => { const gap = _t.copy(_w).sub(f.pos).dot(fwd); steer(c, f, _w.addScaledVector(fwd, 150).clone(), clamp(spd + gap * .9, 50, 360), dt, turn); }; // keep station at _w, on somebody who is moving
const beside = (c, dt) => { const r = c.cr.r; _w.set(42, 10, 30).applyQuaternion(r.obj.quaternion).add(r.pos); hold(c, c.cr.m, dt, r.fwd, r.vel.length(), 2.2); };
const front = (c, f, x, y, z, dt) => { const p = c.p; _w.set(x, y, 0).applyQuaternion(_q.setFromEuler(_e.set(p.pitch || 0, p.yaw, 0))).add(p.pos).addScaledVector(p.fwd, z); hold(c, f, dt, p.fwd, p.speed, 2.4); }; // ahead of you and off to one side, clear of your guns
const loop = (c, S, h = 0) => { S.w ??= 0; if (c.cr.r.pos.distanceTo(S.pt) < 190) S.w += .55; S.pt.set(A.x - 200 + Math.cos(S.w) * 620, 100 + Math.sin(S.w * 1.3) * 70 + h, A.z - 420 + Math.sin(S.w) * 620); }; // one wide, easy turn to follow him round
const mine = c => { c.cr.r.script = c.cr.m.script = () => {}; field(c); }; // both follow this file, not the fighting code
const next = (S, n) => { S.s = n; S.t = 0; S.k = 0; };

// a line that belongs to one step is dropped when you are already past it
const talk = (c, t, who, line) => { const S = c.S, n = S.s; c.after(t, () => c.phase === 'play' && c.S === S && S.s === n && c.radio(who, line)); };

export const PATROL = {
  formation: { quiet: true, go(c, S) { crew(c); mine(c); next(S, 0); mark(c, c.cr.r.pos, 'MAJ REYES'); S.pt = A.clone().add(_t.set(-60, 40, 90)); c.p.landCd = 1e9; talk(c, .2, 'Bridge', "Scarlett flight, you're clear of the deck. It's two buoys today. It's always two buoys."); talk(c, 5.6, REYES, "Thank you, Park. Two, come up beside me."); talk(c, 11.4, MILLER, "Two's drifting left again."); talk(c, 14.6, REYES, "I've got eyes, Sergeant."); },
    run(c, S, dt) {
      S.t += dt; const p = c.p; beside(c, dt);
      if (S.s === 0) { if (S.t > 4) c.hud.lesson('steer'); if (S.w !== undefined || c.cr.r.pos.distanceTo(S.pt) < 190) loop(c, S); lead(c, S.pt, dt); if (S.t > 5 && near(c) < 290) S.k += dt; if (S.k > 9 && isTouch && !S.look) { S.look = 1; next(S, .6); sfx('power', .6); c.hud.lesson('look'); mark(c, null); c.radio(REYES, "Good. Have a look round, Two. There's a whole planet out there and you're staring at my tail."); return false; } if (S.k > 9) away(); return false; }
      if (S.s === .6) { loop(c, S); lead(c, S.pt, dt); if (input.looking) S.k += dt; if (S.k > 1 || S.t > 16) away(); return false; }
      function away() { next(S, 1); sfx('power', .6); c.hud.lesson('boost'); mark(c, B, 'BUOY TWO'); c.radio(REYES, "There you go. Nice and close. You're allowed to enjoy it."); talk(c, 5.6, REYES, "The second buoy's gone quiet. Last one there buys the salt."); }
      if (S.s === 1) { const d = lead(c, _u.copy(B).setY(B.y + 60).clone(), dt, 210); if (p.boosting > .5) S.k += dt; if (d < 160) next(S, 1.5); if (p.pos.distanceTo(B) < 620) brakeTime(); }
      if (S.s === 1.5) { circle(); if (p.pos.distanceTo(B) < 620) brakeTime(); }
      if (S.s === 2) { circle(); if (input.brake && p.speed < p.st.speed * .75) S.k += dt; if (S.k > 1) { next(S, 3); c.hud.lesson(null); mark(c, null); sfx('power', .6); c.radio(REYES, "Better. You turn tighter when you're slow. Worth knowing when somebody's stuck to your tail."); talk(c, 6.6, MILLER, "Dead power cell. This thing's older than Two."); talk(c, 10, REYES, "Nineteen years, that's been out here. Log it, and leave its light on."); } }
      if (S.s === 3) { circle(); return S.t > 14; }
      return false;
      function brakeTime() { next(S, 2); c.hud.lesson('brake'); c.radio(REYES, "You're coming in like a freight lift. Brake, or you'll be wearing it."); }
      function circle() { _w.set(B.x + Math.cos(c.time * .35) * 190, B.y + 70, B.z + Math.sin(c.time * .35) * 190); steer(c, c.cr.r, _w.clone(), 90, dt); }
    }, goals: (c, S) => S.s === .6 ? [{ t: 'Check your surroundings' }] : S.s === 0 ? [{ t: `Form up with Major Reyes: ${Math.min(100, Math.round(S.k / 9 * 100))}%` }] : S.s < 2 ? [{ t: 'Inspect the second buoy' }] : [{ t: S.s === 2 ? 'Brake beside the buoy' : 'Follow Major Reyes' }] },

  paint: { quiet: true, go(c, S) { crew(c); mine(c); next(S, 0); S.n = 0; S.ok = 0; c.p.landCd = 1e9; c.radio(REYES, "Right. I've got a rack of practice rounds and nothing on till lunch. It's only paint."); talk(c, 5.2, REYES, "I'm going to sit behind you now. You won't like it."); talk(c, 9.4, MILLER, 'Ten credits on the paint.'); },
    run(c, S, dt) {
      S.t += dt; const p = c.p, r = c.cr.r; front(c, c.cr.m, 70, 34, 90, dt); const tail = (d = 190) => { _w.copy(p.pos).addScaledVector(p.fwd, -d).setY(p.pos.y + 22); steer(c, r, _w.clone(), clamp(r.pos.distanceTo(_w) * 1.2 + 30, 60, 260), dt, 2.6); };
      if (S.s === 0) { tail(); if (S.t > 9) c.hud.lesson('roll'); if (S.t > (S.n ? 5 : 12) && !p.flipT) { next(S, 1); S.n++; p.hurt = 0; S.m = c.missile({ team: 'e', ground: true, pos: r.pos.clone(), fwd: _t.copy(p.pos).sub(r.pos).normalize().clone() }, p, .001, { tier: 0 }); S.m.spd = 165; c.hud.note('PRACTICE ROUND'); sfx('missile', .7); } }
      else if (S.s === 1) { tail(); if (S.m.target === p && p.rollT > 0 && S.m.pos.distanceTo(p.pos) < 420) S.m.target = null; const gone = !c.missiles.includes(S.m); if (S.m.target !== p || gone) { const won = S.m.target !== p; if (won) { S.ok++; S.m.life = Math.min(S.m.life, .8); sfx('power', .6); c.radio(REYES, S.ok > 1 ? "Twice. All right, that wasn't luck." : "Good, it lost you. That might've been luck, so we'll do it again."); } else c.radio(REYES, S.n > 1 ? "More paint. Listen for the tone, it speeds up when it's close." : "That's all over your tail. You were looking at it. Don't look at it, roll."); if (S.ok > 1 || S.n > 4) { next(S, 2); mark(c, r.pos, 'MAJ REYES'); c.hud.lesson('flip'); talk(c, 3.6, REYES, "I'm still behind you. Turn round and do something about it."); if (S.ok > 1) talk(c, 8, MILLER, "There goes my ten credits."); } else next(S, 0); } }
      else if (S.s === 2) { tail(230); if (p.flipT > 0) { next(S, 3); mark(c, null); c.hud.lesson(null); sfx('power', .6); } }
      else if (S.s === 3) { front(c, r, 26, 14, 130, dt); if (S.t > 2 && !S.k) { S.k = 1; c.radio(REYES, "There you are. You drift left when you're busy. Did you know that?"); talk(c, 5, REYES, "Don't fix it. It's how I find you."); } return S.t > 11; }
      return false;
    }, goals: (c, S) => S.s < 2 ? [{ t: `Evade the practice rounds: ${Math.min(2, S.ok)}/2` }] : [{ t: S.s === 2 ? 'Turn and face Major Reyes' : 'Follow Major Reyes' }] },

  range: { quiet: true, go(c, S) { crew(c); mine(c); next(S, 0); S.L = []; c.p.landCd = 1e9; c.radio(REYES, "Targets are out. Don't aim at the drone, aim where it's going to be."); talk(c, 5, MILLER, "He means shoot the ring."); talk(c, 7, REYES, "I mean shoot the ring."); drones(c, S, 3); c.hud.lesson('aim'); },
    run(c, S, dt) {
      S.t += dt; const p = c.p, left = S.L.filter(e => e.alive).length; front(c, c.cr.r, 75, 26, 120, dt); front(c, c.cr.m, -80, 34, 85, dt);
      if (S.s === 0 && !left) { next(S, 1); S.ammo = p.ammo; drones(c, S, 2, 820); c.hud.lesson('lock'); c.radio(REYES, "Nice. Now the expensive way. Keep your nose on it till it says lock, then let one go."); }
      else if (S.s === 1 && !left) { next(S, 2); c.radio(MILLER, "That old hulk's still drifting into the lane, sir. I put it in the log in spring."); talk(c, 4.8, REYES, "Then we'll tidy up. Two, you won't dent that with the small gun. Swap to the big one."); const o = buildFreighter(); o.scale.setScalar(1.2); o.position.copy(H); o.rotation.set(.3, .7, .5); c.scene.add(o); const e = S.h = c.target('freighter', o, H.clone()); e.label = 'DEAD HULK'; e.hp = e.max = 230; e.loot = null; e.move = (e, dt) => { o.rotation.y += dt * .02; }; mark(c, H, 'DEAD HULK'); c.after(4.8, () => c.phase === 'play' && c.hud.lesson('swap')); }
      else if (S.s === 2 && !S.h.alive) { next(S, 3); mark(c, null); c.hud.lesson(null); c.radio(REYES, "That's the lane clear. Put that in your log, Miller."); talk(c, 5.4, MILLER, "Sir, your right thruster's smoking again."); talk(c, 9, REYES, "It hums. It's always hummed."); }
      return S.s === 3 && S.t > 12;
    }, goals: (c, S) => S.s < 2 ? [{ t: `Destroy the target drones: ${S.L.filter(e => !e.alive).length}/${S.L.length}` }] : S.s === 2 ? [{ t: 'Destroy the derelict hulk' }] : [{ t: 'Follow Major Reyes' }] },

  recover: { quiet: true, go(c, S) { crew(c); mine(c); next(S, 0); S.far = new V(1300, 420, -2600); },
    run(c, S, dt) {
      S.t += dt; const g = c.carrier.pos; for (const [f, x] of [[c.cr.r, 70], [c.cr.m, -70]]) { if (S.s < 1) front(c, f, x, 14, x > 0 ? 130 : 95, dt); else steer(c, f, _w.set(g.x + x * 2.4, g.y + 190, g.z - 760).clone(), 100, dt); }
      if (S.s === 0) { if (S.t > 1 && !S.k) { S.k = 1; mark(c, g, 'CARRIER'); c.fx.flash(S.far, 260, '#ff9a7a', .5); c.fx.ring(S.far, 160, .8, '#ff7a5a'); talk(c, .8, MILLER, "Did anybody else see that? Out past the rocks."); talk(c, 4.4, 'Bridge', "I've got nothing on the scope, Three."); talk(c, 7.8, REYES, "Write it down anyway, Park. I saw it too."); talk(c, 11.6, REYES, "Take us home, Two. Come in over the front and let the deck catch you."); } if (S.t > 12) { next(S, 1); mark(c, null); c.mustLand = true; c.exit = 'jump'; c.p.landCd = 0; c.hud.lesson('land'); talk(c, 5.4, REYES, "You can do that in the middle of a fight, too. They'll patch you up, reload you and throw you back out."); } }
      if (c.p.land > 0 && !S.off) { S.off = 1; c.hud.lesson(null); if (save.settings.tips !== false) c.hud.tip('off'); }
      return false; // the deck ends it
    }, goals: () => [{ t: 'Return to the carrier' }] },
};
// Target drones: they cannot shoot, and they fly slow, lazy circles.
function drones(c, S, n, far = 520) {
  const p = c.p, o = _t.copy(p.pos).addScaledVector(p.fwd, far).setY(clamp(p.pos.y, -200, 400)).clone(); if (Math.hypot(o.x, o.z) > 2300) o.multiplyScalar(2000 / Math.hypot(o.x, o.z)); S.L = [];
  for (let i = 0; i < n; i++) { const q = o.clone().add(_u.set((i - (n - 1) / 2) * 130, i * 26 - 20, i * 50)), e = c.spawn('scout', q); e.label = 'TARGET DRONE'; e.hp = e.max = 34; e.loot = null; e.d = { ...e.d, evade: 0 }; e.token = 0; let a = i * 2; e.script = (e, dt) => { a += dt * .32; steer(c, e, _w.set(o.x + Math.cos(a + i * 2) * 240, o.y + Math.sin(a * 1.7 + i) * 60, o.z + Math.sin(a + i * 2) * 240).clone(), 62, dt, 1.2); }; S.L.push(e); }
}
