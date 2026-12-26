// The opening, played: the race home, the sky over the coast, and the escape.
import { arm } from './hull.js';
import * as THREE from 'three';
import { Op } from './motion.js';
import { lens } from './post.js';
import { buildDreadnought, setThrust } from './models.js';
import { buildTyrant, TBOX } from './tyrant.js';
import { buildMothership } from './cities.js';
import { BASE_POS } from './world.js';
import { addScar } from './finale.js';
import { sfx, cine, muffle } from './audio.js';
import { clearSubs, scene as subScene } from './subs.js';
import { holdMusic } from './music.js';
import { buildTransport } from './crafts.js';
import { crew, steer, say, REYES, MILLER } from './patrol.js';
const V = THREE.Vector3, rand = (a, b) => a + Math.random() * (b - a), _a = new V(), _b = new V(), _c = new V(), Y = new V(0, 1, 0), clamp = THREE.MathUtils.clamp;
const BX = [[0, 0, 0, 96, 58, 440], [0, -80, -40, 28, 24, 76], [92, 108, 54, 24, 54, 78], [112, -4, 40, 32, 28, 330], [-112, -4, 40, 32, 28, 330]];
function warpIn(c, team, obj, pos, yaw, o) { const k = c.capital(team, obj, pos, yaw, o); k.warp = .5; sfx('jump', .8); return k; }
const mother = (c, pos, yaw, label) => warpIn(c, 'a', buildMothership(1), pos, yaw, { kind: 'mother', label, hp: 5200, boxes: BX, box: [96, 58, 440], r: 90, gun: .25, heavy: 1.4 });
const frigate = (c, pos, yaw = 0) => { const f = c.frigate(pos); f.yaw = yaw; f.obj.rotation.y = yaw; f.warp = .5; sfx('jump', .5); return f; };
const dread = (c, pos, yaw, tier = 1) => { const o = buildDreadnought(tier), k = warpIn(c, 'e', o, pos, yaw, { kind: 'boss', label: 'MOTHERSHIP', hp: 9e9, box: o.userData.box, wedge: true, r: 90, heavy: 1.1 }); k.beamT = 4; return arm(c, k); };
const drift = (vx, vz) => (k, dt) => { k.pos.x += vx * dt; k.pos.z += vz * dt; k.obj.position.set(k.pos.x, k.pos.y + Math.sin(k.t * .5) * 2, k.pos.z); };
// long orange beam between two big ships
const beam = (c, from, to, w = 12, n = 14) => { sfx('beam', .8); for (let i = 0; i < n; i++) c.after(i * .06, () => { c.fx.ray(from.label === 'TYRANT' ? new V(0, 0, -800 * TS).applyAxisAngle(Y, from.yaw).add(from.pos) : from.pos, _a.copy(to.pos).add(_b.set(rand(-20, 20), rand(-10, 10), rand(-60, 60))), w, '#ff6a3a', .1); if (i % 3 === 0) c.fx.explode(_c.copy(to.pos).add(_b.set(rand(-40, 40), rand(-20, 30), rand(-160, 160))), rand(2, 4)); c.shake = Math.max(c.shake, .25); }); };

const live = c => c.phase === 'play', lerp3 = (o, a, b, k) => o.lerpVectors(a, b, k), ease = k => k * k * (3 - 2 * k);
// A filmed moment inside the fight. shots(t, camera) places the camera and returns the field of view; tick(t, dt) moves the actors and returns true when it is over.
function film(c, lines, { shots, tick, cue, end }) {
  const op = new Op(); clearSubs(); const F = c.focus = { t: 0, d: 1e9, f: c.p, cam(k, dt) { let fov = shots(T, k) || 42; k.up.set(0, 1, 0); k.lookAt(_b); fov = op.hold(k, fov, dt, .16, Math.min(1.1, c.shake), 4); if (Math.abs(k.fov - fov) > .05) { k.fov = fov; k.updateProjectionMatrix(); } k.updateMatrixWorld(); } }; let T = 0;
  for (const m of c.missiles) if (m.foe) m.life = Math.min(m.life, .1); const p = c.p, at = p.pos.clone(), yaw = p.yaw, dir = new V(-Math.sin(yaw), 0, -Math.cos(yaw)); let run = 0;
  subScene(lines, null, k => live(c) && cue?.(k)); lens.film = true; const over = () => { lens.film = false; if (c.focus === F) c.focus = null; c.fade = 0; c.hud.boss(null); clearSubs(); };
  c.anims.push(dt => { if (!live(c)) { over(); holdMusic(false); muffle(false); return true; } T += dt; run += dt * 70; // you keep flying, straight and level, while the camera is elsewhere
    p.pos.copy(at).addScaledVector(dir, Math.min(run, 900)); const g = c.world.topAt(p.pos.x, p.pos.z) + 60; if (p.pos.y < g) p.pos.y = at.y = g; p.yaw = yaw; p.pitch = 0; p.roll *= .9; p.vel.copy(dir).multiplyScalar(90); p.fwd.copy(dir); p.obj.position.copy(p.pos); p.obj.rotation.set(0, yaw, p.roll);
    if (tick(T, dt)) { over(); end?.(); return true; } return false; });
}
const tracer = (c, from, to, col, foe) => { _c.copy(to).sub(from).normalize(); c.shoot(from.clone(), _c.clone(), 620, 0, foe, null, { ally: !foe, life: .5, w: 1.2, l: 26 }); c.fx.flash(from, 8, col, .05); };
// the coast keeps burning for as long as you are over it
const burn = (c, S, dt, every) => { if ((S.burn = (S.burn || 0) - dt) > 0) return; S.burn = every; const a = rand(0, 6.28), d = rand(200, 850), x = BASE_POS.x + Math.cos(a) * d, z = BASE_POS.z + Math.sin(a) * d; _a.set(x, c.world.topAt(x, z) + 4, z); c.fx.explode(_a, rand(1, 2.6)); sfx('boom', clamp(.7 - _a.distanceTo(c.p.pos) / 1800, .05, .5)); };
// the mothership over the city; coming back from a checkpoint it is simply already there
const wedge = c => { if (!c.dr) { c.dr = dread(c, new V(BASE_POS.x + 250, 760, BASE_POS.z - 700), Math.PI * .92); c.dr.move = drift(-3, 5); } return c.dr; };
const PADS = [[-300, 260], [180, 420], [420, -120], [-120, -300]];
// Evacuation ships climb away from the port. Slow, straight, and full of people.
function lifter(c, i, T = 26) {
  const o = buildTransport(), [px, pz] = c.world.plan?.spot(4)[i % 4] || PADS[i % 4], q = new V(BASE_POS.x + px, 0, BASE_POS.z + pz), y0 = c.world.heightAt(q.x, q.z) + 10; q.y = y0; o.scale.setScalar(1.5); const L = c.convoyT = c.capital('a', o, q, 0, { kind: 'transport', label: 'LIFTER ' + ['ONE', 'TWO', 'THREE', 'FOUR'][i], hp: 700, box: [14, 11, 42], r: 34 }); L.u = 0; const a = .5 + i * 1.3; L.yaw = a;
  L.move = (k, dt) => { if (!L.hold) L.u += dt / T; const u = L.u, e = u * u * (1.6 - .6 * u); k.pos.y = y0 + e * 860; k.pos.x -= Math.sin(a) * 40 * u * dt; k.pos.z -= Math.cos(a) * 40 * u * dt; k.obj.position.copy(k.pos); k.obj.rotation.set(.06, a, Math.sin(c.time) * .03); for (const s of [-1, 1]) if (Math.random() < .5) { _a.set(s * 14, -10, 18).applyAxisAngle(Y, a).add(k.pos); c.fx.trail(_a, '#8fd8ff', 13, .5); } if (u < .25 && Math.random() < dt * 20) c.fx.puff(_a.set(k.pos.x + rand(-30, 30), y0, k.pos.z + rand(-30, 30)), 14, c.fx.dust, 2, .4); if (u >= 1) gone(c, L); };
  c.fx.ring(q, 90, .8, '#cfe8ff', true); sfx('hover', .7); return L;
}
function gone(c, L) { if (L.out) return; L.out = true; L.alive = false; c.fx.flash(L.pos, 320, '#cfe4ff', .4); c.fx.ring(L.pos, 140, .6, '#8fc8ff'); sfx('jump', .8); c.scene.remove(L.obj); const i = c.caps.indexOf(L); if (i >= 0) c.caps.splice(i, 1); if (c.convoyT === L) c.convoyT = null; }

/* ---------- Two is caught from behind, and the Major is where he said he would be ---------- */
function rescue(c, S) {
  const { r, m } = c.cr, p = c.p, side = new V(Math.cos(p.yaw), 0, -Math.sin(p.yaw)), fw = new V(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)), foes = S.ac.filter(e => e.alive), P0 = r.pos.clone(); let hit = 0, dead = 0, n = 0; r.script = () => {}; for (const e of foes) { e.script = () => {}; e.hp = e.max; }
  const hold = (e, x, y, z) => { e.pos.copy(p.pos).addScaledVector(fw, z).addScaledVector(side, x); e.pos.y += y; e.fwd.copy(fw); e.yaw = p.yaw; e.obj.position.copy(e.pos); e.obj.rotation.set(0, p.yaw, Math.sin(c.time * 2 + x) * .12); setThrust(e.obj, 1.2); };
  film(c, [['+', [[MILLER, "They've got you! Sir, they've got-", .1]]], [null, 1.9], [REYES, 'Hold still.'], [null, 2.3], [REYES, "There you are. Off to the left, like always."], ['+', [[MILLER, "Sir, you're on fire! You're actually on-", .1], [REYES, "Only the one side.", 1.1]]], [null, 3]], {
    shots(t, k) {
      if (t < 3.4) { k.position.copy(p.pos).addScaledVector(fw, 30 - t).addScaledVector(side, -9); k.position.y += 5; _b.copy(p.pos).addScaledVector(fw, -60); _b.y += 5; return 40; } // you, and what is behind you
      if (t < 6.4) { k.position.copy(p.pos).addScaledVector(fw, -30).addScaledVector(side, -62); k.position.y += 16; _b.copy(p.pos).addScaledVector(fw, -58); _b.y += 6; return 48; } // it comes in between
      k.position.copy(r.pos).addScaledVector(fw, 15 - (t - 6.4) * .5).addScaledVector(side, 15); k.position.y += 4; _b.copy(r.pos).addScaledVector(fw, -3); return 42; // the right engine is gone
    },
    tick(t, dt) {
      foes.forEach((e, i) => { if (!e.alive) return; if (i && t > 5.4) { e.pos.addScaledVector(side, 130 * dt).addScaledVector(Y, 60 * dt); e.obj.position.copy(e.pos); e.obj.rotation.z = -1.1; } else hold(e, i ? 22 : 0, i ? 16 : 8, -112); if ((n += dt) > .08 && t < 5.2) { n = 0; _a.copy(e.pos).addScaledVector(fw, 10); tracer(c, _a, t < 4 ? _b.copy(p.pos).addScaledVector(side, rand(-9, 9)).addScaledVector(Y, rand(-6, 9)).clone() : r.pos.clone(), '#ff8a4a', true); sfx('egun', .5); } });
      const u = clamp((t - 3.2) / 1.5, 0, 1), w = ease(u); _a.copy(p.pos).addScaledVector(fw, -46 - (1 - w) * 30).addScaledVector(side, (1 - w) * 210 + (t > 5.6 ? -Math.min(24, (t - 5.6) * 9) : 0)); _a.y += 9 + (1 - w) * 120; r.vel.copy(_a).sub(r.pos); r.pos.copy(_a); r.fwd.copy(fw); r.yaw = p.yaw + (1 - w) * .9; r.roll = (1 - w) * -1.3 + (t > 6 ? Math.sin(t * 7) * .05 - .12 : 0); r.obj.position.copy(r.pos); r.obj.rotation.set((1 - w) * -.4, r.yaw, r.roll); setThrust(r.obj, 1.4);
      if (t > 4.1 && t < 5.3 && Math.random() < dt * 22) { _a.set(1.6, .2, 2).applyQuaternion(r.obj.quaternion).add(r.pos); c.fx.sparks(_a, 8, '#ffb14a', 46, 1.8); c.shake = Math.max(c.shake, .3); }
      if (t > 5 && !hit) { hit = 1; r.burnt = true; lens.impact(r.pos, '#ff5a1c', true); c.slow = { t: .7, k: .3 }; _a.set(1.6, .1, 5).applyQuaternion(r.obj.quaternion).add(r.pos); c.fx.explode(_a, 1.1); cine('thump', .8); c.shake = .9; }
      if (r.burnt) for (let i = 0; i < 2; i++) { _a.set(1.6, .1, 5 + i * 3).applyQuaternion(r.obj.quaternion).add(r.pos); c.fx.puff(_a, 5, '#2a2422', 1.3, .5); c.fx.trail(_a, '#ff7a2a', 4, .25); }
      if (t > 5.4 && !dead) { dead = 1; const e = foes[0]; if (e) { e.script = null; e.invuln = false; c.kill(e, false); } sfx('bigboom', .7); }
      return t > 13.2;
    },
    end() { r.script = null; r.yr = r.pitch = 0; for (const e of foes) if (e.alive) { e.script = null; e.invuln = false; e.flee = 2.5; } S.saved = c.time; },
  });
}

/* ---------- the last lifter ---------- */
function lose(c, S) {
  const { r, m } = c.cr, d = c.dr, L = S.L, nose = new V(), eye = new V(), v = new V(), from = r.pos.clone(); let hit = 0, shot = 'nose', q0 = 0; r.script = () => {}; L.hold = true; d.move = null; sfx('charge'); for (const e of c.ents) if (e.fighter && e.team === 'e') e.flee = 3;
  const cue = k => { shot = k; q0 = 0; if (k === 'go') { from.copy(L.pos).add(_a.set(-150, -70, 210)); cine('ignite', .8); } if (k === 'quiet') { holdMusic('mute'); muffle(true); } if (k === 'fire') fire(); };
  const fire = () => { hit = .001; clearSubs(); subScene([[null, 99]], null); muffle(false); for (let i = 0; i < 8; i++) c.fx.ray(nose, _a.copy(r.pos).add(_b.set(rand(-4, 4), rand(-4, 4), rand(-4, 4))), 17, '#ff6a3a', .34); c.fx.blast(r.pos, 1.6); lens.impact(r.pos, '#ff5a1c'); lens.wave(r.pos, 1.1, 1.2); eye.copy(r.pos); r.alive = false; c.scene.remove(r.obj); cine('thump'); sfx('static'); c.shake = 1.3; };
  holdMusic('mute'); film(c, [['!', 'nose'], ['Bridge', "It's charging. It's right over the lifter."], [MILLER, "They can't get that thing out of the way in time. It's going to hit them."], ['!', 'go'], [REYES, "Those guns go for whatever's hottest. They always did."], [MILLER, "Sir, you've got one engine."], [REYES, "Then I'd better push it. Miller, about the salt. It was me."], ['!', 'quiet'], [REYES, "Two. You're drifting left."], [null, 1.3], [REYES, "That's it. Stay there."], [null, .7], ['!', 'fire']], {
    cue, shots(t, k) {
      if (hit) { k.position.copy(v.set(0, 0, 0)).add(S.eye || eye); _b.copy(eye); return 36; }
      if (shot === 'nose') { k.position.copy(L.pos).add(_a.set(-120, -60, 250 - q0 * 4)); _b.copy(nose).lerp(L.pos, .45); return 52; } // the lifter, and what is above it
      if (shot === 'go') { k.position.copy(r.pos).addScaledVector(r.fwd, -26).add(_a.set(10, 7, 0)); _b.copy(nose); return 50; } // over his shoulder, straight at it
      k.position.copy(r.pos).addScaledVector(r.fwd, 17 - q0 * .3).add(_a.set(6, 1.5, 0)); (S.eye ||= new V()).copy(k.position); _b.copy(r.pos); return 34; // his face would be here
    },
    tick(t, dt) {
      q0 += dt; const heat = Math.min(1, t / 20); nose.set(-24, -46, -196).applyAxisAngle(Y, d.yaw).add(d.pos); L.pos.y += dt * 5; L.obj.position.copy(L.pos); if (!hit) { c.fx.flash(nose, 60 + heat * 190, '#ff8a4a', .08); if (Math.random() < dt * 20) c.fx.sparks(nose, 5, '#ffb070', 90, 3); c.shake = Math.max(c.shake, heat * .35); }
      if (!hit) { if (shot === 'nose') { steer(c, r, _a.copy(L.pos).add(_b.set(-150, -70, 210)).clone(), 90, dt); } else { const to = _a.copy(nose).lerp(L.pos, .35).add(_b.set(-120, 60, 60)); r.pos.copy(lerp3(v, from, to, Math.min(1, (shot === 'go' ? q0 / 13 : .75 + q0 / 26)))); r.fwd.copy(nose).sub(r.pos).normalize(); r.yaw = Math.atan2(-r.fwd.x, -r.fwd.z); r.pitch = Math.asin(r.fwd.y); r.roll = Math.sin(t * 5) * .06 - .1; r.obj.position.copy(r.pos); r.obj.rotation.set(r.pitch, r.yaw, r.roll); setThrust(r.obj, 1.7); if (shot === 'go' && Math.random() < dt * 9) tracer(c, r.pos, nose, '#9fdcff', false); }
        for (let i = 0; i < 2; i++) { _a.set(1.6, .1, 5 + i * 3).applyQuaternion(r.obj.quaternion).add(r.pos); c.fx.puff(_a, 5, '#2a2422', 1.4, .5); c.fx.trail(_a, '#ff7a2a', 5, .3); } }
      if (hit) { hit += dt; c.fade = hit < .18 ? 1 : Math.max(0, 1 - (hit - .18) / .4); return hit > 3.4; } return false;
    },
    end() { holdMusic('mute'); L.hold = false; L.u = Math.max(L.u, .86); d.move = drift(-3, 5); S.s = 9; S.t = 0; for (const [at, who, line] of [[0, MILLER, "Sir?"], [3, MILLER, "Scarlett One, check in."], [6.4, 'Bridge', "I've lost Scarlett One."], [10, 'Earth Control', "Lifter four's through the cloud. They're all right. Will you tell him thank you?"], [16.4, MILLER, "I had him right there. He was right there."], [19.4, 'Commander Vale', "Sergeant, get off that channel. Two, you've got the squadron. Climb."]]) say(c, at + .4, who, line); c.after(19, () => holdMusic(false)); },
  });
}

// Out through the smoke, with the coast getting smaller behind you.
function climb(c, S) {
  const p = c.p, at = p.pos.clone(), f = new V(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)), s = new V(-f.z, 0, f.x), u = new V(); let pit = 0; cine('ignite', .8); lens.at.copy(at); lens.zoom = 1; lens.ca = .8; lens.wave(at, .8, .8);
  film(c, [['Bridge', "Two, Three, deck's open. Come home."], [null, .6], [MILLER, "Don't look down, Two."], [null, 9]], {
    shots(t, k) { k.position.copy(p.pos).addScaledVector(f, 24 + t * 5).addScaledVector(s, 13); k.position.y += 12 + t * 7; _b.copy(p.pos); _b.y -= t * 1.4; return 50; }, // from above, so the city is behind you
    tick(t, dt) { pit += (.62 - pit) * Math.min(1, dt * 1.6); at.addScaledVector(f, dt * 95); at.y += dt * 150 * pit; p.pos.copy(at); p.pitch = pit; p.fwd.copy(u.copy(f).multiplyScalar(Math.cos(pit)).setY(Math.sin(pit))); p.vel.copy(p.fwd).multiplyScalar(120); p.obj.position.copy(p.pos); p.obj.rotation.set(pit, p.yaw, 0); setThrust(p.obj, 1.6); const m = c.cr?.m; if (m?.alive) { m.script = () => {}; m.pos.copy(p.pos).addScaledVector(s, -26).addScaledVector(f, -14); m.obj.position.copy(m.pos); m.obj.rotation.set(pit, p.yaw, Math.sin(t) * .05); setThrust(m.obj, 1.5); } c.fade = Math.max(0, (t - 5.6) / 1.1); return t > 6.8; },
    end() { c.fade = 1; S.home = 1; },
  });
}

/* ---------- Halberd ---------- */
function halberd(c, S) {
  const h = S.hal, T = S.ty, from = h.pos.clone(), wound = new V(), dir = new V(), side = new V(), sp = new V(); let shot = 'hal', q = 0, hit = 0, k = 0, eye = null; h.gun = 0; h.max = 0; h.move = () => {}; T.move = null; T.heavy = 0; for (const e of c.ents) if (e.fighter && e.team === 'e') e.flee = 3;
  const crash = () => { hit = .001; c.slow = { t: 1.6, k: .3 }; lens.impact(wound, '#ff5a1c'); lens.wave(wound, 1.4, 1.6); muffle(false); cine('thump'); sfx('bigboom'); sfx('quake'); c.shake = 1.6; h.alive = false; c.scene.remove(h.obj); const i = c.caps.indexOf(h); if (i >= 0) c.caps.splice(i, 1); addScar(T.obj); c.scar = true; c.fx.blast(wound, 15); c.fx.shock(wound, 3600, 2.6, '#cfe8ff'); c.fx.flash(wound, 4200, '#ffffff', .6);
    for (let i = 0; i < 16; i++) c.after(.3 + i * .17, () => { _a.set(rand(-90, 90), 108, -900 + i * 104).applyAxisAngle(Y, T.yaw).add(T.pos); c.fx.explode(_a, rand(6, 11)); if (i % 3 === 0) sfx('boom', .7); }); };
  film(c, [['!', 'hal'], ['Captain Oduya', "Vanguard, this is Halberd. I make you about two minutes short of a jump."], ['Commander Vale', "Hold formation, Captain."], ['!', 'close'], ['Captain Oduya', "I put the boats out and told everyone to get in them. They're all still standing here."], ['Commander Vale', 'Oduya.'], ['!', 'run'], ['Captain Oduya', "You'll want to start the clock, Marta."], ['Marshal Dray', "What's that frigate doing?", true], [null, 9]], {
    cue(s) { shot = s; q = 0; if (s === 'close') { cine('servo', .6); } if (s === 'run') { from.copy(h.pos); cine('ignite'); sfx('power'); } },
    shots(t, K) {
      if (hit) { K.position.copy(wound).addScaledVector(dir, -760 + hit * 16).addScaledVector(side, 1080); K.position.y += 420; _b.copy(wound).lerp(T.pos, .62); _b.y -= hit * 8; return 50; } // from a distance, so you see all of it
      if (shot === 'hal') { K.position.copy(h.pos).addScaledVector(dir, -460 + q * 9).addScaledVector(side, 96); K.position.y += 62; _b.copy(h.pos).lerp(T.pos, .3); return 22; } // one ship, and the size of the other
      if (shot === 'close') { K.position.copy(h.pos).addScaledVector(dir, 66 - q * 1.6).addScaledVector(side, 44); K.position.y += 25; _b.copy(h.pos).addScaledVector(dir, 4); _b.y += 12; return 36; } // the bridge, lights on
      if (k < .9) { K.position.copy(h.pos).addScaledVector(dir, -118).addScaledVector(side, 34); K.position.y += 32; _b.copy(h.pos).addScaledVector(dir, 220); return 48 + k * 16; } // behind it all the way in
      if (!eye) eye = wound.clone().addScaledVector(side, 430).addScaledVector(dir, -70).add(_a.set(0, 60, 0)); K.position.copy(eye); _b.copy(h.pos).lerp(wound, .6); return 56; // and side on for the last second
    },
    tick(t, dt) {
      q += dt; wound.set(64, 4, -690).multiplyScalar(T.obj.scale.x).applyAxisAngle(Y, T.yaw).add(T.pos); if (!hit) { dir.copy(wound).sub(from).normalize(); side.set(-dir.z, 0, dir.x).normalize(); }
      if (!hit) { if (shot === 'run') { k = Math.min(1, q / 9.6); if (k > .78 && !S.mute) { S.mute = 1; muffle(true); holdMusic('mute'); } } const e = shot === 'run' ? .04 * k + .96 * k ** 3 : 0; h.obj.position.copy(lerp3(h.pos, from, wound, e)); const yaw = Math.atan2(-dir.x, -dir.z), want = shot === 'hal' ? h.yaw : yaw; h.yaw += Math.atan2(Math.sin(want - h.yaw), Math.cos(want - h.yaw)) * Math.min(1, dt * 1.6); h.obj.rotation.set(shot === 'run' ? Math.asin(clamp(dir.y, -.4, .4)) : 0, h.yaw, Math.sin(k * 11) * .07);
        for (const s of [-16, 0, 16]) { _a.set(s, -2, 62).applyQuaternion(h.obj.quaternion).add(h.pos); c.fx.trail(_a, '#8fd8ff', shot === 'run' ? 15 + k * 16 : 7, .3 + k * .5); }
        if (shot === 'run' && k > .2 && k < .97) { if (Math.random() < dt * 5) { _a.set(rand(-110, 110), 104, rand(-820, -300)).applyAxisAngle(Y, T.yaw).add(T.pos); c.fx.ray(_a, sp.copy(h.pos).add(_c.set(rand(-26, 26), rand(-20, 20), rand(-30, 30))), 5, '#ff6a3a', .18); sfx('siege', .3); } if (Math.random() < dt * (3 + k * 9)) { _a.set(rand(-13, 13), rand(-4, 13), rand(-60, 50)).applyQuaternion(h.obj.quaternion).add(h.pos); c.fx.explode(_a, rand(.22, .5)); c.shake = Math.max(c.shake, .25); } }
        if (k >= 1) crash(); }
      else { hit += dt; T.pos.y -= 9 * dt; T.obj.position.copy(T.pos); T.obj.rotation.z += dt * .045; T.obj.rotation.x += dt * .012; if (Math.random() < dt * 5) { _a.copy(wound).add(_c.set(rand(-30, 30), rand(-20, 20), rand(-30, 30))); c.fx.explode(_a, rand(2, 4)); } }
      return hit > 6.2;
    },
    end() { muffle(false); holdMusic(false); wreckDrift(c, T); S.done = true; },
  });
}
const wreckDrift = (c, T) => { T.heavy = 0; T.move = (o, dt) => { o.pos.y -= 7 * dt; o.obj.position.copy(o.pos); o.obj.rotation.z += dt * .02; if (Math.random() < dt * 5) { c.fx.explode(_b.set(rand(-150, 150), rand(-20, 110), rand(-800, 800)).add(o.pos), rand(4, 8)); sfx('boom', .3); } }; };

/* ---------- the sky over Earth ---------- */
const TY = new V(-330, 230, -2280), TS = 1.3;
function orbit(c, S, stage) { // who is still here; a checkpoint puts them back without the entrances
  if (!c.fl) { c.fl = [new V(470, -30, 1700), new V(-700, 90, 2100)].map(p => c.frigate(p)); c.cr = { m: c.wingman(0, MILLER) }; c.wingman(1); c.wingman(2); if (stage) { c.dr = dread(c, new V(560, 120, -300), Math.PI + .1); c.d2 = dread(c, new V(1200, -40, -60), Math.PI * .75, 2); for (const d of [c.dr, c.d2]) d.warp = .01; } }
  if (stage < 2 && !c.hal) { c.hal = c.frigate(new V(-430, 40, 1560), 0); c.hal.label = 'HALBERD'; } S.hal = c.hal;
}
const tyrant = c => { const T = buildTyrant(); T.scale.setScalar(TS); return c.ty = warpIn(c, 'e', T, TY.clone(), Math.PI - .12, { kind: 'boss', label: 'TYRANT', hp: 9e9, box: [170, 96, 910], boxes: TBOX.map(b => b.map(v => v * TS)), r: 300, heavy: .9 }), arm(c, c.ty); };

export const CHAPTER = {
  homebound: { quiet: true, go(c, S) { S.t = 0; S.n = 0; for (const [x, y, z] of [[-460, -40, 1500], [430, 30, 1320]]) c.frigate(new V(x, y, z)); S.reyes = crew(c).r; say(c, .2, 'Bridge', "That's Earth. There's no lights. The whole grid's out."); say(c, 3.8, REYES, "Same as this morning, Two. Stay beside me and shoot what I shoot."); say(c, 9, MILLER, "Sir, they never got that thruster out."); say(c, 12.2, REYES, "I can hear it, Sergeant. Right, contacts ahead. These ones shoot back."); S.w = [['scout', 'scout', 'fighter'], ['fighter', 'fighter', 'swarm', 'swarm', 'swarm']]; },
    run(c, S, dt) { S.t += dt; if (S.n < 2 && S.t > (S.n ? 3 : 11) && c.foes() <= S.n) { c.squad(S.w[S.n++]); S.t = 1; sfx('incoming', .7); if (S.n === 2) say(c, 3, REYES, "There's more. Don't chase the first one you see, go for the one that's looking at you."); } if (S.n === 2 && S.t > 4 && !c.foes()) { if (!S.e) { S.e = S.t; c.radio('Earth Control', "Vanguard? Is that you? They're over the seawall. Please, please hurry."); say(c, 5.2, REYES, "With me. We're going down there."); c.focus = { t: 0, d: 4.6, r: .8, a: 2.6, h: 9, f: S.reyes }; } if (S.t - S.e > 9) { c.exit = 'jump'; return true; } } return false; }, goals: (c, S) => [{ t: c.foes() ? `Eliminate the enemy ships over Earth: ${c.foes()} left` : 'Eliminate the enemy ships over Earth' }] },

  coast: { quiet: true, go(c, S) { S.t = 0; S.n = 0; crew(c); say(c, .5, 'Commander Vale', "You're over the coast. Get those fighters off the housing blocks."); say(c, 4.8, MILLER, "The whole port's on fire. I can't pick anything out of that."); say(c, 9.2, REYES, "Then look out of the window, Sergeant."); S.w = [['scout', 'fighter'], ['fighter', 'fighter', 'scout']]; },
    run(c, S, dt) { S.t += dt; burn(c, S, dt, 1.1); if (S.n < 2 && S.t > 3 && c.foes() <= S.n) { c.squad(S.w[S.n++]); S.t = 1; sfx('incoming', .7); } return S.n === 2 && S.t > 6 && !c.foes(); }, goals: c => [{ t: c.foes() ? `Eliminate the fighters over the city: ${c.foes()} left` : 'Eliminate the fighters over the city' }] },

  lifters: { quiet: true, go(c, S) { S.t = 0; S.i = 0; S.away = 0; S.r = 6; crew(c); c.radio('Earth Control', "We've got three lifters on the pads, four hundred people on each. I can only send one at a time. Can you keep them off us?"); say(c, 7.4, REYES, "Two, go high. Miller, low. Nobody gets near them."); },
    run(c, S, dt) { S.t += dt; burn(c, S, dt, .9); if (S.L && S.L.out) { S.away++; S.L = null; S.g = 0; if (S.away === 1) c.radio('Earth Control', "That's the first one away! Second one's rolling out."); if (S.away === 2) c.radio(MILLER, "Two away. Is anybody else counting these? I've got four and there's still more."); } if (!S.L && S.i < 3 && S.t > 3 && (S.g = (S.g ?? 1) - dt) <= 0) S.L = lifter(c, S.i++, 24); if ((S.r -= dt) <= 0 && S.away < 3) { S.r = 10; if (c.foes() < 5) c.squad(S.i > 1 ? ['fighter', 'fighter', 'scout'] : ['fighter', 'scout'], rand(0, 6.28), 1200); }
      if (S.away === 3) { if (!S.end) { S.end = S.t; c.radio('Earth Control', "That's all three. That's twelve hundred people. Thank you."); } return S.t - S.end > 5; } return false; }, goals: (c, S) => [{ t: `Defend the lifters: ${S.away}/3 away`, hot: S.L && S.L.hp < S.L.max * .4 }] },

  wedge: { quiet: true, go(c, S) { S.t = 0; S.s = 0; crew(c); c.p.boost = 1; sfx('warp'); c.radio('Bridge', "There's something coming through the cloud. That's not a frigate. It's way too wide."); },
    run(c, S, dt) { S.t += dt; burn(c, S, dt, .5); const B = BASE_POS;
      if (S.s === 0 && S.t > 4.6) { S.s = 1; S.t = 0; const d = wedge(c); c.panic([[MILLER, "What is that? What the hell is-", .3], ['Bridge', "It's a mothership! It's right over the city!", .8]]); c.shake = 1; sfx('quake'); c.after(3.6, () => live(c) && c.panic([[MILLER, "It's firing! It's firing into the-", 0], [REYES, "Get out from under it! Get to the edge, go!", .8]])); c.after(2.6, () => { for (let i = 0; i < 9; i++) c.after(i * .28, () => { if (!live(c)) return; const x = B.x + 200 - i * 70, z = B.z - 380 + i * 90, y = c.world.topAt(x, z); _a.set(x, y, z); c.fx.ray(d.pos, _a, 9, '#ff6a3a', .25); c.fx.blast(_a, 1.6); sfx('bigboom', .7); c.shake = Math.max(c.shake, .5); }); }); say(c, 8.2, MILLER, "That was the hospital."); say(c, 12.4, REYES, "I know. Eyes up, Sergeant."); c.after(4, () => live(c) && c.squad(['fighter', 'fighter', 'scout'])); }
      if (S.s === 1 && S.t > 21 && !c.p.flipT && !c.p.rollT && !c.oob) { S.s = 2; S.t = 0; const p = c.p; S.ac = [0, 1].map(i => { const e = c.spawn('ace', _a.copy(p.pos).addScaledVector(p.fwd, -240).add(_b.set(i * 34 - 17, 24, 0)).clone()); e.invuln = true; e.r = 9; e.shieldR = 9; e.yaw = p.yaw; e.fwd.copy(p.fwd); e.token = 9; e.mcd = 99; e.target = p; e.rt = 9; e.d = { ...e.d, dmg: 5 }; return e; }); c.panic([[MILLER, "Two, behind you! There's two of them, they're-", 0], [REYES, 'Where?', .8], [MILLER, 'Out of the smoke! Right on you!', .4], [REYES, 'Two, turn! Turn now!', .9]]); sfx('alarm'); }
      if (S.s === 2 && S.t > 3.4) { S.s = 3; rescue(c, S); }
      return S.s === 3 && !!S.saved && c.time - S.saved > 1.5; }, goals: (c, S) => [{ t: S.s >= 2 ? 'Shake the two fighters behind you' : S.s ? 'Get clear of the mothership' : 'Regroup with your squadron', hot: S.s >= 2 }] },

  skies: { quiet: true, go(c, S) { S.t = 0; S.k0 = c.stat.own; S.kill = 0; crew(c).r.burnt = true; wedge(c); const B = BASE_POS, at = [[-700, 700, 700, .5], [560, 640, 900, -.35], [-160, 860, 1050, .05], [980, 780, 500, -.7]]; c.fl = []; c.radio('Resolute', "Vanguard, it's Resolute. We're on your east side, we'll keep the way out open."); say(c, 6.4, MILLER, "Sir, put it down on Resolute. They've got a deck."); say(c, 10, REYES, "It's full of wounded. I can still turn."); say(c, 13.6, MILLER, 'One way.'); say(c, 15, REYES, "It's the good way."); for (const k of [18, 26]) c.after(k, () => { if (live(c) && c.dr.alive && !c.focus) { c.missile({ team: 'e', ground: true, pos: _c.copy(c.dr.pos).setY(c.dr.pos.y - 40).clone() }, c.p, 10, { tier: 0 }); c.warnMissile(0); sfx('missile', .7); } });
      at.forEach(([x, y, z, r], i) => c.after(.4 + i * .5, () => { if (i === 2) { c.res = mother(c, new V(x, y, z), r, 'RESOLUTE'); c.res.move = drift(1, -6); } else c.fl.push(frigate(c, new V(x, y, z), r)); c.shake = Math.max(c.shake, .5); })); c.after(1.8, () => { for (let i = 0; i < 4; i++) { const w = c.spawn('wing', _a.set(c.p.pos.x + (i - 1.5) * 60, c.p.pos.y + 60, c.p.pos.z + 700), 'a'); w.keep = true; w.warp = .45; w.yaw = 0; w.fwd.set(0, 0, -1); } }); c.after(3, () => live(c) && c.squad(['fighter', 'fighter', 'fighter', 'scout'], undefined, 1200)); },
    run(c, S, dt) { S.t += dt; burn(c, S, dt, .5); if ((S.r = (S.r ?? 9) - dt) <= 0) { S.r = 9; if (c.foes() < 7) c.squad(['fighter', 'fighter', 'scout', 'swarm', 'swarm'], rand(0, 6.28), 1300, true); } if ((S.b = (S.b ?? 9) - dt) <= 0) { S.b = 9; const L = c.caps.filter(k => k.team === 'a' && k.alive); if (L.length) beam(c, c.dr, L[Math.random() * L.length | 0]); } S.kill = c.stat.own - S.k0;
      if (S.t > 28 && !S.l) { S.l = 1; const f = c.fl.find(k => k.alive); if (f) { beam(c, c.dr, f, 14, 20); c.after(1.2, () => c.wreck(f)); c.panic([['Kestrel Bay', "We're hit! The reactor's-", .2], ['Resolute', 'Kestrel Bay, get your people off-', .8], ['Kestrel Bay', "There isn't time, there isn't-", .6]]); say(c, 4.6, 'Bridge', "That was Kestrel Bay. That was... they're gone."); } } return S.t > 36 && (S.kill >= 5 || S.t > 80); }, goals: (c, S) => [{ t: `Eliminate the enemies over the city: ${Math.min(5, S.kill)}/5` }] },

  lastlift: { quiet: true, go(c, S) { S.t = 0; S.s = 0; S.r = 9; crew(c).r.burnt = true; wedge(c); c.radio('Bridge', "There's two more of them up high. And something behind those. I don't know what that is."); say(c, 5.2, 'Commander Vale', "We can't hold the coast. Anyone who still has engines, break orbit now."); say(c, 10.6, 'Earth Control', "Vanguard, I've still got one on the pad. It's the cadets. I told them to wait till last."); say(c, 16.4, REYES, "I'll see them up, Commander."); say(c, 19.6, 'Commander Vale', 'Major.'); say(c, 21.6, REYES, "It's two minutes, Marta."); },
    run(c, S, dt) { S.t += dt; burn(c, S, dt, .35); if (S.s === 0 && S.t > 11) { S.s = 1; S.L = lifter(c, 3, 62); } if (S.s === 1 && (S.r -= dt) <= 0) { S.r = 10; if (c.foes() < 6) c.squad(['fighter', 'fighter', 'scout'], rand(0, 6.28), 1200, true); } if (S.s === 1 && S.L.u > .52 && !c.p.flipT && !c.p.rollT) { S.s = 2; lose(c, S); }
      if (S.s === 9) { if (!S.up && S.t > 19.6) { S.up = 1; c.mark = new V(c.p.pos.x - Math.sin(c.p.yaw) * 1100, 960, c.p.pos.z - Math.cos(c.p.yaw) * 1100); c.markT = 'EXTRACTION'; if (Math.hypot(c.mark.x, c.mark.z) > 2200) { c.mark.x *= .5; c.mark.z *= .5; } } if (S.t > 19.6 && !S.climb && (c.p.pos.distanceTo(c.mark) < 260 || c.p.pos.y > c.mark.y - 30) && !c.p.flipT && !c.p.rollT) { S.climb = 1; c.mark = null; climb(c, S); } if (S.home) { c.exit = 'jump'; return true; } } return false; }, goals: (c, S) => S.s === 9 ? S.up ? [{ t: 'Reach the extraction point' }] : [] : [{ t: 'Defend the last lifter' }] },

  exodus: { quiet: true, go(c, S) { S.t = 0; S.s = 0; orbit(c, S, 0); S.res = c.res = c.capital('a', buildMothership(1), new V(820, -60, 1300), .1, { kind: 'mother', label: 'RESOLUTE', hp: 5200, boxes: BX, box: [96, 58, 440], r: 90, gun: .3, heavy: 1.4 }); say(c, .3, 'Commander Vale', "The drives need four minutes before we can jump. Keep them off us."); say(c, 5.4, MILLER, "I'm on your right, Two. I'm not... I'm leaving the left one."); c.after(2, () => live(c) && c.squad(['fighter', 'fighter', 'fighter'])); },
    run(c, S, dt) { S.t += dt; if ((S.r = (S.r ?? 11) - dt) <= 0) { S.r = 9; if (c.foes() < 6) c.squad(['fighter', 'fighter', S.t > 25 ? 'lancer' : 'scout'], undefined, 1200, true); }
      if (S.s === 0 && S.t > 14) { S.s = 1; c.dr = dread(c, new V(520, 120, -900), Math.PI + .1); c.dr.move = drift(4, 16); c.panic([['Bridge', "It followed us up! It's right on top of-", 0], [MILLER, 'I see it, I see it!', .9], ['Commander Vale', 'All ships, hard over!', .6]]); c.shake = .8; }
      if (S.s === 1 && S.t > 25) { S.s = 2; c.d2 = dread(c, new V(1500, -40, -300), Math.PI * .75, 2); c.d2.move = drift(-10, 9); beam(c, c.dr, S.res, 14, 24); c.panic([['Resolute', "Direct hit! The drive bay's-", .6], ['Bridge', "Resolute, you're venting, you're-", .8], ['Resolute', "We know! Vanguard, don't you wait for us!", .8]]); }
      if (S.s === 2 && S.t > 34) { S.s = 3; beam(c, c.d2, S.res, 18, 26); c.after(1.4, () => { if (!live(c)) return; c.wreck(S.res); c.slow = { t: 1.2, k: .4 }; }); say(c, 4, 'Bridge', "Resolute's gone. There were eleven hundred people on that."); say(c, 8, 'Commander Vale', "Eyes forward, Lieutenant. Later."); }
      return S.s === 3 && S.t > 47; }, goals: () => [{ t: 'Defend the fleet' }] },

  tyrant: { quiet: true, go(c, S) { S.t = 0; S.s = 0; orbit(c, S, 1); },
    run(c, S, dt) { S.t += dt; if (S.s === 0 && S.t > .6) { S.s = 1; S.t = 0; S.ty = tyrant(c); S.ty.move = drift(4, 24); c.focus = { t: 0, d: 6.4, r: 27, a: .62, h: -9, f: { pos: S.ty.pos, fwd: new V(.12, 0, 1).normalize() } }; c.hud.boss('TYRANT'); c.shake = 1.3; sfx('quake'); sfx('siege'); for (const f of c.ents) if (f.fighter && f.team === 'e' && Math.random() < .6) f.flee = 3; c.panic([['Bridge', "New contact, it's- no, that can't be right-", .5], [MILLER, "That's one ship?", 1]]); say(c, 3.8, 'Marshal Dray', "Marta. I asked for you by name. They said you were at Neptune, counting buoys.", true); }
      if (S.s === 1 && S.t > 9 && !S.w) { S.w = 1; c.squad(['fighter', 'fighter', 'lancer'], undefined, 1100, true); say(c, 1, MILLER, "It isn't even shooting at us. It doesn't care."); }
      if (S.s === 1 && S.t > 20 && (S.b = (S.b ?? 0) - dt) <= 0) { S.b = 7; const f = c.fl.find(k => k.alive); if (f) beam(c, S.ty, f, 16, 20); }
      if (S.s === 1 && S.t > 27 && !c.p.flipT && !(c.p.land > 0)) { S.s = 2; halberd(c, S); } return !!S.done; }, goals: () => [{ t: 'Defend the frigates', hot: true }] },

  aboard: { quiet: true, go(c, S) { S.t = 0; orbit(c, S, 2); if (!c.ty) { const T = tyrant(c); T.warp = .01; addScar(T.obj); T.obj.rotation.z = .25; } wreckDrift(c, c.ty); c.radio('Bridge', "She went right through the front of it. Its shield's gone. All of it."); c.after(4.8, () => live(c) && c.panic([['Commander Vale', "Drive's ready. Two, Miller, get on the deck!", 0], ['Bridge', 'Fire on nine, fire on eleven-', 1.1], ['Commander Vale', "We jump the second you're down!", .9], [MILLER, "Go, Two! I'm right behind you!", 1]])); c.mustLand = true; c.exit = 'jump'; c.p.landCd = 0; c.after(3, () => live(c) && c.squad(['fighter', 'scout'], undefined, 1400, true)); },
    run(c, S, dt) { S.t += dt; if (Math.random() < dt * 5) { const k = c.carrier.pos; _a.set(rand(-60, 60), rand(20, 56), rand(-300, 300)).add(k); c.fx.puff(_a, 26, '#2a2422', 2.4, .5); if (Math.random() < .25) c.fx.explode(_a, rand(1, 2)); } return false; }, // landing on the carrier ends it
    goals: () => [{ t: 'Land on the carrier', hot: true }] },
};
