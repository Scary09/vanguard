// Big things that come apart in stages, and missions about our own people: covering a crippled frigate, finding a lost squadron.
import { lens } from './post.js';
import * as THREE from 'three';
import { BASE_POS } from './world.js';
import { buildArm, buildFreighter, buildPlatform, buildTransport } from './crafts.js';
import { buildFooting, buildFrigate, buildSam, buildShip, buildTurret, glowSprite, setThrust, Kit, box, cylZ, cached } from './models.js';
import { chat, mate } from './chatter.js';
import { tear } from './hull.js';
import { sfx } from './audio.js';
const V = THREE.Vector3, Y = new V(0, 1, 0), _a = new V(), _b = new V(), clamp = THREE.MathUtils.clamp, rand = (a, b) => a + Math.random() * (b - a), mmss = t => { t = Math.max(0, Math.ceil(t)); return `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; }, on = l => l.filter(e => e.alive).length;
const lit = (l, on) => { for (const f of l) { f.visible = on; if (f.userData.glow) f.userData.glow.visible = on; } };
const housing = () => cached('enginepod', () => { const k = new Kit(.04, 2); k.add(cylZ(9, 7.5, 12, 12), '#33363a', { p: [0, 0, -5] }).add(cylZ(10, 10, 2, 12), '#8a5a34', { p: [0, 0, 1] }); for (let i = 0; i < 6; i++) { const a = i * 1.047; k.add(box(2, 2, 13), '#1d1f22', { p: [Math.cos(a) * 9, Math.sin(a) * 9, -5] }); } return k.build(); });

/* ---------- engines: shoot them and the ship stops ---------- */
export function engines(c, cap, list, hp) { // list: [x, y, z, size, things to switch off]
  return cap.engines = list.map(([x, y, z, s, off]) => { const o = housing(); o.scale.setScalar(s); const e = c.mount(cap, [x, y, z], 'engine', o, 0); e.r = 13 * s * cap.obj.scale.x + 3; e.hp = e.max = hp; e.off2 = off; e.engineOf = cap; return e; });
}
export function engineDown(c, e) {
  const cap = e.engineOf, q = e.pos.clone(); for (const o of e.off2) { o.visible = false; o.userData.dead = true; } tear(c, cap, q, 1.5); c.fx.blast(q, 2.2); sfx('bigboom'); c.shake = Math.max(c.shake, .5); let t = 0;
  c.anims.push(dt => { t += dt; if (!cap.alive || t > 40) return true; if (Math.random() < dt * 16) { _a.copy(e.off).multiplyScalar(cap.obj.scale.x).applyAxisAngle(Y, cap.yaw).add(cap.pos); c.fx.puff(_a, rand(12, 24), '#26211e', 3, .5); c.fx.trail(_a, '#ff7a2a', 16, .4); } return false; });
}

/* ---------- freighters ---------- */
export function freightIn(c, S) {
  const n = 3 + Math.min(2, c.lvl / 1.6 | 0), y = c.space ? 30 : 420, Z = 1.3; S.t = 120; S.gone = 0;
  S.L = Array.from({ length: n }, (_, i) => {
    const o = buildFreighter(), q = new V(-1500 + (i % 2) * 260, y + (i % 3) * 90, -900 + i * 260); o.scale.setScalar(Z);
    const h = c.capital('e', o, q, -Math.PI / 2, { kind: 'freight', box: [28 * Z, 22 * Z, 102 * Z], r: 40, max: 0, boxes: [[0, 3, 2, 27, 20, 62], [0, 0, 81, 20, 16, 24], [0, 0, -79, 16, 11, 19]].map(b => b.map(v => v * Z)) }); h.v = 24;
    const e = c.target('freighter', new THREE.Group(), q.clone()); e.hulled = h; h.core = e; const glows = o.children.filter(k => k.isSprite); engines(c, h, [[-9, 0, 104, .85, [glows[0]]], [9, 0, 104, .85, [glows[1]]]], e.max * .16);
    for (const p of o.userData.guns) { const g = c.mount(h, p, 'flak', buildTurret(), 9); g.hull = h; }
    h.move = (k, dt) => { const live = on(h.engines); h.v += ((live === 2 ? 24 : live ? 11 : 1.5) - h.v) * (1 - Math.exp(-.7 * dt)); h.tilt = (h.tilt || 0) + ((live ? (2 - live) * .05 : .2) - (h.tilt || 0)) * (1 - Math.exp(-.4 * dt)); h.pos.x += h.v * dt; e.vel.set(h.v, 0, 0); o.position.copy(h.pos); o.position.y += Math.sin(c.time * .6 + i) * 3; o.rotation.z = h.tilt; e.pos.copy(h.pos); c.mounts(h); if (!live && !h.told) { h.told = 1; e.crip = true; chat(c, 'crippled'); } };
    return e;
  }); chat(c, 'freight');
}
export function freightDead(c, e) { // it breaks its back, burns, and then goes
  const h = e.hulled, o = h.obj; h.move = null; h.alive = false; c.caps.splice(c.caps.indexOf(h), 1); for (const k of c.ents) if (k.mount === h && k.alive) { k.alive = false; } let t = 0, v = 0, w = 0;
  c.anims.push(dt => { t += dt; v += 7 * dt; w += dt * .09; o.position.x += h.v * dt; o.position.y -= v * dt * (c.space ? .4 : 2.4); o.rotation.x += w * dt; o.rotation.z += w * dt * .8; if (Math.random() < dt * 9) { _a.set(rand(-24, 24), rand(-10, 18), rand(-100, 100)).applyQuaternion(o.quaternion).add(o.position); c.fx.explode(_a, rand(1, 2.4)); sfx('boom', clamp(.9 - _a.distanceTo(c.p.pos) / 2200, .1, .8)); } if (t < 2.8) return false; c.fx.blast(o.position, 4.4); lens.wave(o.position, clamp(1100 / Math.max(300, o.position.distanceTo(c.camera.position)), .15, .9), 1.1); c.fx.shock(o.position, 420, 1, '#ffd0a0'); c.fx.flash(o.position, 500, '#ffe0b0', .35); sfx('bigboom'); c.shake = Math.max(c.shake, .7); c.scene.remove(o); return true; });
}
export function freightRun(c, S, dt) {
  S.t -= dt; if (!on(S.L)) { if (S.gone) c.radio('Bridge', S.gone > 1 ? `${S.gone} got away. We'll be seeing that cargo again.` : "One got away. The rest didn't."); return true; } if (S.t > 0 || S.jumped) return false; S.jumped = 1;
  for (const e of S.L) if (e.alive && !e.crip) { e.alive = false; S.gone++; const h = e.hulled, o = h.obj; for (const k of c.ents) if (k.mount === h) k.alive = false; h.alive = false; c.caps.splice(c.caps.indexOf(h), 1); let v = 40; c.anims.push(d => { v += 5200 * d; o.position.x += v * d; o.scale.z = 1.3 + v * .002; if (o.position.x < 9000) return false; c.scene.remove(o); return true; }); c.fx.flash(e.pos, 200, '#ffb08a', .3); }
  if (S.gone) sfx('jump'); if (S.gone > S.L.length / 2) c.fail('The freighters escaped'); return false;
}
export const freightGoal = S => { const n = S.L.filter(e => !e.crip && e.alive).length; return [{ t: `Destroy the freighters: ${S.L.length - S.gone - on(S.L)}/${S.L.length - S.gone}`, clock: S.jumped ? undefined : mmss(S.t), hot: !S.jumped && S.t < 25 }, ...(n && !S.jumped ? [{ t: `Shoot their engines so they can't jump: ${n} can still run`, side: true }] : [])]; };

/* ---------- a frigate that cannot run yet ---------- */
export function coverIn(c, S) {
  S.t = 0; S.T = 80; S.w = 4; const o = buildFrigate(1), q = new V(120, 10, -500); S.c = c.convoyT = c.capital('a', o, q, .4, { kind: 'transport', label: 'FRIGATE KITE', hp: 900 * (1 + .3 * c.lvl), box: [22, 17, 76], r: 40, gun: .9 }); o.rotation.y = .4; lit(o.userData.flames, false); S.c.fires = [];
  for (const [x, y, z] of [[10, 9, 20], [-14, 3, 40]]) tear(c, S.c, _a.set(x, y, z).applyAxisAngle(Y, .4).add(q).clone(), .8); c.panic([['Frigate Kite', "Vanguard, we've lost both engines, we're just sitting here-", .2], ['Commander Vale', 'How long to fix them?', 1], ['Frigate Kite', "Eighty seconds! If nobody shoots at us!", .8]]); S.c.move = (k, dt) => { k.obj.position.y = k.pos.y + Math.sin(S.t * .7) * 3; k.obj.rotation.z = .1 * (1 - clamp(S.t / S.T, 0, 1)); };
}
export function coverRun(c, S, dt) {
  S.t += dt; if (!S.c.alive) return false; if ((S.w -= dt) <= 0 && S.t < S.T - 10) { S.w = 13; if (c.foes() < 4 + c.lvl) { c.squad([['scout', 'scout'], ['fighter', 'scout'], ['swarm', 'swarm', 'swarm', 'swarm']][(S.n = (S.n || 0) + 1) % 3], rand(0, 6.28), 1300, true); sfx('incoming', .6); } }
  if (S.t > S.T * .55 && !S.half) { S.half = 1; lit(S.c.obj.userData.flames.slice(0, 1), true); c.radio('Frigate Kite', "That's one engine lit! Keep them busy!"); } if (S.t < S.T) return false;
  const k = S.c, o = k.obj; k.max = 0; c.convoyT = null; c.caps.splice(c.caps.indexOf(k), 1); lit(o.userData.flames, true); c.radio('Frigate Kite', "Both engines! We're moving! I could kiss every one of you."); let t = 0; c.anims.push(d => { t += d; const v = 20 + t ** 3 * 220; o.rotation.z *= 1 - d; o.position.x -= Math.sin(.4) * v * d; o.position.z -= Math.cos(.4) * v * d; o.scale.z = 1 + Math.max(0, t - 2) * 2; if (t < 4) return false; c.fx.flash(o.position, 300, '#cfe4ff', .4); sfx('jump', .8); c.scene.remove(o); return true; }); return true;
}
export const coverGoal = (c, S) => [{ t: 'Defend the frigate', clock: mmss(S.T - S.t), hot: S.c.hp < S.c.max * .4 }];

/* ---------- Amber Squadron has stopped answering ---------- */
const AMBER = 'Captain Sato';
export function searchIn(c, S) {
  const W = c.world, a0 = Math.atan2(c.p.fwd.x, c.p.fwd.z); S.i = 0; S.t = 0; S.P = [[850, .2], [1450, -.75], [1500, 1.5]].map(([d, a], i) => { let x = Math.sin(a0 + a) * d, z = Math.cos(a0 + a) * d; for (let k = 1; k < 20 && W.tower(x, W.heightAt(x, z) + 12, z, 60, true); k++) { x = Math.sin(a0 + a + k * .13) * d; z = Math.cos(a0 + a + k * .13) * d; } const y = W.heightAt(x, z), o = buildShip(['heron', 'pike', 'heron'][i]); o.scale.setScalar(1.5); o.position.set(x, y + 2.6, z); o.rotation.set(.22 - i * .2, i * 2.1 + 1, .3 - i * .22); setThrust(o, 0); for (const f of o.userData.flames) f.visible = false; c.scene.add(o); const g = glowSprite('#ffb04a', 60, .8); g.position.set(x, y + 16, z); c.scene.add(g); return { p: new V(x, y + 14, z), g }; });
  c.mark = S.P[0].p; c.markT = 'BEACON 1'; c.radio('Bridge', "Amber stopped answering forty minutes ago. There were six of them. I've got three beacons."); c.radio(mate(), "Sato wouldn't leave a beacon on unless they had to. Come on.");
}
export function searchRun(c, S, dt) {
  S.t += dt; for (const q of S.P) { q.g.material.opacity = .35 + .5 * (Math.sin(c.time * 5) > .3); if (Math.random() < dt * 9) c.fx.puff(_a.copy(q.p).add(_b.set(rand(-4, 4), -8, rand(-4, 4))), 12, q === S.P[S.i] ? '#ff9a4a' : '#3a3432', 4, .5); }
  if (S.i < 3 && Math.hypot(c.p.pos.x - S.P[S.i].p.x, c.p.pos.z - S.P[S.i].p.z) < 270 && c.p.pos.y - S.P[S.i].p.y < 320) {
    S.i++; S.t = 0; sfx('power', .6); if (S.i < 3) { c.mark = S.P[S.i].p; c.markT = 'BEACON ' + (S.i + 1); } else c.mark = null;
    if (S.i === 1) { c.radio(mate(), "Canopy's open. There's nobody in it."); c.radio('Bridge', "Then somebody walked away from it. That's good. That's good, isn't it?"); c.after(6, () => c.phase === 'play' && (c.squad(['fighter', 'fighter', 'scout']), sfx('incoming', .7), c.radio(mate(), "Company. They've been sitting on these beacons."))); }
    if (S.i === 2) { c.radio('Amber Five', "I can hear engines. Is that ours? Please be ours."); c.radio('Commander Vale', "It's ours, Five. Who's with you?"); c.radio('Amber Five', "Just me. The captain took the others up the slope. They had to carry Lena."); c.after(9, () => c.phase === 'play' && (c.squad(['lancer', 'fighter', 'fighter'], undefined, 1300), sfx('incoming', .7))); }
    if (S.i === 3) { c.radio(AMBER, "That's a Scarlett tail. About time. We've been throwing rocks."); c.radio('Commander Vale', "How many, Captain?"); c.radio(AMBER, "Four of us, and Five down the hill. I had six this morning."); c.lost = S.P[2].p.clone(); }
  } return S.i > 2 && S.t > 9 && c.foes() < 3;
}
export const searchGoal = S => [{ t: S.i > 2 ? 'Cover the survivors' : `Find Amber Squadron: ${S.i}/3 beacons` }];
export function pickupIn(c, S) {
  S.t = 0; S.w = 6; S.T = 58; const at = (c.lost || BASE_POS).clone(); at.y = c.world.heightAt(at.x, at.z) + 26; const o = buildTransport(); o.scale.setScalar(1.6); S.at = at; const from = at.clone().add(new V(500, 520, 1500)); S.c = c.convoyT = c.capital('a', o, from.clone(), 0, { kind: 'transport', label: 'TRANSPORT LARK', hp: 700 * (1 + .3 * c.lvl), box: [15, 12, 45], r: 34 });
  S.c.move = (k, dt) => { const t = S.t, e = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); }, a = e(t / 13), b = e((t - 44) / 14), was = _a.copy(k.pos); k.pos.lerpVectors(from, at, a); k.pos.addScaledVector(_b.set(-700, 620, -2200), b * b); const vx = k.pos.x - was.x, vz = k.pos.z - was.z; if (Math.hypot(vx, vz) > 20 * dt) k.yaw += Math.atan2(Math.sin(Math.atan2(-vx, -vz) - k.yaw), Math.cos(Math.atan2(-vx, -vz) - k.yaw)) * Math.min(1, dt * 2); k.obj.position.copy(k.pos); k.obj.rotation.set(-.1 * b, k.yaw, Math.sin(t) * .03); if (t < 44) c.fx.puff(_b.copy(at).setY(at.y - 22).add(_a.set(rand(-20, 20), 0, rand(-20, 20))), 9 * a, '#8a7a62', 1.6, .35); };
  c.radio('Transport Lark', "Lark's coming in for your people. I need about half a minute on the ground."); c.radio('Commander Vale', "You'll have it. Two, nobody touches that transport.");
}
export function pickupRun(c, S, dt) {
  S.t += dt; if (!S.c.alive) return false; if ((S.w -= dt) <= 0 && S.t < 46) { S.w = 11; if (c.foes() < 6) { c.squad([['fighter', 'fighter'], ['lancer', 'scout', 'scout'], ['swarm', 'swarm', 'swarm', 'swarm', 'swarm']][(S.n = (S.n || 0) + 1) % 3], rand(0, 6.28), 1400, true); sfx('incoming', .6); } } if (S.t > 26 && !S.a) { S.a = 1; c.radio(AMBER, "Lena's aboard. Going back for Five."); } if (S.t > 43 && !S.b) { S.b = 1; c.radio('Transport Lark', "That's everyone. That's everyone who's here. Lifting."); }
  if (S.t < S.T) return false; c.scene.remove(S.c.obj); c.caps.splice(c.caps.indexOf(S.c), 1); c.convoyT = null; c.fx.flash(S.c.pos, 260, '#cfe4ff', .4); sfx('jump', .7); c.radio(AMBER, "Scarlett, I owe you a squadron. Give me a week and I'll have one."); return true;
}
export const pickupGoal = (c, S) => [{ t: 'Defend the transport', clock: mmss(S.T - S.t), hot: S.c.hp < S.c.max * .4 }];

/* ---------- the harbour on Earth ---------- */
export function harbourIn(c, S) {
  const W = c.world; S.L = W.port.spots.map((p, i) => { const o = i === 2 ? buildSam() : buildTurret(); o.position.copy(p); o.scale.setScalar(i === 5 ? 1 : 1.3); c.scene.add(o); const F = buildFooting(false); F.position.copy(p); F.scale.set(i === 2 ? 14.6 : 12.6, 16, i === 2 ? 14.6 : 12.6); c.scene.add(F); return c.target(i === 2 ? 'sam' : i % 2 ? 'flak' : 'turret', o, p.clone().add(new V(0, 6, 0))); });
  c.mark = W.port.spots[2]; c.markT = 'HARBOUR'; c.radio('Bridge', "They've put guns all along the harbour. There are people trying to get boats out past them."); c.radio('Commander Vale', "Then the harbour's first. It's west of you, on the water.");
}
export function harbourRun(c, S) {
  const n = on(S.L); if (n < 4 && !S.half) { S.half = 1; c.radio('Earth Control', "I can see you from the tower! I can actually see you! Keep going!"); } if (n) return false; c.mark = null; c.radio('Earth Control', "The first boat's moving. Oh, look at that. They're all moving."); return true;
}
export const harbourGoal = S => [{ t: `Destroy the harbour guns: ${S.L.length - on(S.L)}/${S.L.length}` }];

/* ---------- gun platforms: three arms, a shield, and a core under it ---------- */
export function platIn(c, S) {
  const n = 3 + (c.lvl > 3 ? 1 : 0), Z = 1.2; S.L = Array.from({ length: n }, (_, i) => {
    const a = i / n * 6.283 + .7, o = buildPlatform(), q = new V(Math.cos(a) * 780, -60 + (i % 3) * 110, -350 + Math.sin(a) * 780); o.position.copy(q); o.scale.setScalar(Z); c.scene.add(o); const arms = [], guns = [];
    for (let k = 0; k < 3; k++) { const g = buildTurret(); g.scale.setScalar(1.3); g.position.set(...o.userData.guns[k]).multiplyScalar(Z).add(q); c.scene.add(g); guns.push(c.target('flak', g, g.position.clone().setY(g.position.y + 11))); }
    for (let k = 0; k < 3; k++) { const b = k * 2.094, m = buildArm(); m.scale.setScalar(Z); m.rotation.y = -b; m.position.set(q.x + Math.cos(b) * 50 * Z, q.y, q.z + Math.sin(b) * 50 * Z); c.scene.add(m); const e = c.target('arm', m, new V(q.x + Math.cos(b) * 122 * Z, q.y, q.z + Math.sin(b) * 122 * Z)); arms.push(e); }
    const e = c.target('platform', o, q.clone()); e.hp = e.max *= .6; e.invuln = true; e.shieldR = 44; const s = glowSprite('#4a90ff', 170, .5); s.position.copy(q); c.scene.add(s); Object.assign(e, { arms, guns, glow: s }); for (const k of arms) k.armOf = e; return e;
  }); chat(c, 'platform');
}
export function armDown(c, e) {
  const o = e.obj, P = e.armOf, b = -o.rotation.y, v = new V(Math.cos(b) * 34, rand(-14, 20), Math.sin(b) * 34), w = [rand(-1, 1), rand(-.6, .6), rand(-1, 1)]; let t = 0; c.fx.blast(e.pos, 1.8); c.fx.sparks(o.position, 30, '#8fc8ff', 90, 2.6); sfx('bigboom', .8); c.shake = Math.max(c.shake, .3);
  c.anims.push(dt => { t += dt; o.position.addScaledVector(v, dt); o.rotation.x += w[0] * dt; o.rotation.y += w[1] * dt; o.rotation.z += w[2] * dt; if (t < 5 && Math.random() < dt * 20) { c.fx.trail(o.position, '#ff7a2a', 14, .5); c.fx.puff(o.position, 12, '#26211e', 2, .5); } if (t < 8) return false; o.scale.multiplyScalar(1 - dt * 3); if (t < 9.4) return false; c.scene.remove(o); return true; });
  const n = on(P.arms); P.glow.material = P.glow.material.clone(); P.glow.material.opacity = .5 * n / 3; if (n) return; P.invuln = false; P.glow.visible = false; c.fx.ring(P.pos, 150, .7, '#7ab8ff'); c.fx.flash(P.pos, 260, '#9ad0ff', .25); sfx('break'); if (P.alive) chat(c, 'platOpen');
}
export function platDead(c, e) {
  const o = e.obj; e.guns.forEach((g, i) => c.after(.25 + i * .3, () => g.alive && c.kill(g, false))); let t = 0, v = 0; c.fx.blast(o.position, 2.4); sfx('bigboom', .8);
  c.anims.push(dt => { t += dt; v += 6 * dt; o.position.y -= v * dt; o.rotation.x += dt * t * .07; o.rotation.z += dt * t * .05; if (Math.random() < dt * 8) { _a.set(rand(-50, 50), rand(-34, 14), rand(-50, 50)).add(o.position); c.fx.explode(_a, rand(1, 2.2)); sfx('boom', clamp(.9 - _a.distanceTo(c.p.pos) / 2000, .1, .7)); } if (t < 2.4) return false; c.fx.blast(o.position, 4); lens.wave(o.position, clamp(1100 / Math.max(300, o.position.distanceTo(c.camera.position)), .15, .9), 1.1); c.fx.shock(o.position, 380, 1, '#ffd0a0'); c.fx.flash(o.position, 460, '#ffe0b0', .3); sfx('bigboom'); c.shake = Math.max(c.shake, .6); c.scene.remove(o); return true; });
}
export const platGoal = S => { const L = S.L.filter(e => e.alive), n = L.reduce((k, e) => k + on(e.arms), 0); return [{ t: `Destroy the platforms: ${S.L.length - L.length}/${S.L.length}` }, ...(n ? [{ t: `Shoot off their power arms: ${n} left`, side: true }] : [])]; };
