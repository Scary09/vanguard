// A filmed moment that ends behind your own ship without a cut. The scene says what each shot is and moves its actors;
// this looks after time, the camera, your ship and giving the controls back.
import * as THREE from 'three';
import { Rig, smooth } from './motion.js';
import { lens } from './post.js';
import { animate } from './rig.js';
import { setThrust } from './models.js';
import { hush, muffle, sfx } from './audio.js';
import { clearSubs } from './subs.js';
const V = THREE.Vector3, _a = new V(), _b = new V(), _s = new V(), _e = new THREE.Euler(), Y = new V(0, 1, 0);
// o: at (centre), clear (how far from it you come back in), home and end (times), speed(T), shot(T), place(n, T, a, b) returns [fov, roll, spring, look spring, sway, shake size],
// enter(n, rig), tick(T, dt, real), follow (moves with the camera), over(cut), y (height you return at)
export function stage(c, o) {
  const p = c.p, C = o.at, W = c.world, rig = new Rig(), stay = p.pos.clone(), h = new V(), sd = new V(), last = new V(), fov0 = c.fx.lite ? 66 : 68; let T = 0, shot = 0, rate = 1, done = false, yaw = p.yaw, side = 1, kick = 0;
  c.killing = { skip: () => { if (T > .4 && !done) { hush(); finish(true); } }, then: null }; for (const m of c.missiles) if (m.foe) m.life = 0; for (const e of c.ents) if (e.fighter && e.team === 'e') e.flee = Math.max(e.flee || 0, 4); for (const b of c.bullets) b.on = false; clearSubs(); for (const q of c.picks) if (q.on) c._collect(q); c.pmesh.visible = false; c.onKill?.(true); c.shake = c.jolt = 0; c.fade = 0; const F = c.focus = { t: 0, d: 1e9, f: p, cam };
  let up = 0; const hidden = (a, b, u) => { for (let i = 0; i < 9; i++) { _s.lerpVectors(a, b, i / 10); _s.y += u * (1 - i / 10); if (_s.y < W.heightAt(_s.x, _s.z) + 4 || W.block(_s, 3)) return true; } return false; }; // something stands between the lens and what it is filming: go higher
  function home() { // a clear course away from it all; this happens under a cut
    h.copy(stay).sub(C).setY(0); if (h.lengthSq() < 1) h.set(0, 0, 1); h.normalize(); let best = h.clone(), bn = 1e9; if (!c.space) for (let i = 0; i < 12; i++) { _a.copy(h).applyAxisAngle(Y, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5); let n = i * 8; for (let k = 0; k < 8; k++) n = Math.max(n, W.topAt(C.x + _a.x * (o.clear + k * 160), C.z + _a.z * (o.clear + k * 160))); if (Math.hypot(C.x + _a.x * (o.clear + 700), C.z + _a.z * (o.clear + 700)) > W.limit) n += 900; if (n < bn) { bn = n; best.copy(_a); } } h.copy(best); sd.set(-h.z, 0, h.x);
    p.pos.copy(C).addScaledVector(h, o.clear); p.pos.y = c.space ? C.y + 12 : Math.max(o.y ?? C.y, bn + 110); p.pos.y = Math.min(p.pos.y, (W.top ?? 9e3) - 60); const L = Math.hypot(p.pos.x, p.pos.z), lim = W.limit - 500; if (L > lim) { p.pos.x *= lim / L; p.pos.z *= lim / L; } yaw = Math.atan2(-h.x, -h.z); W.lane?.(p.pos, h, 2200, 60); p.obj.visible = true;
  }
  function cam(k, dt) {
    dt = Math.min(dt, .05); if (!done) { T += dt; rate = o.speed(T); c.slow = { t: .2, k: rate }; } const n = T >= o.home ? 99 : o.shot(T); if (n === 99 && shot !== 99) home(); let f, r, s1 = 2, s2 = 2.6, sway = 1, size = 1;
    if (n === 99) { const t = T - o.home, len = o.end - o.home, w = smooth(len * .34, len * .92, t), an = (1 - w) * 2.9 * side, lead = smooth(len * .6, len * .95, t), rr = 27 - 7.5 * w + Math.sin(w * Math.PI) * 7; _a.copy(h).multiplyScalar(-Math.cos(an)).addScaledVector(sd, Math.sin(an)).multiplyScalar(rr).add(p.pos); _a.y += 2.2 + 3 * w; _b.copy(p.pos).addScaledVector(h, 90 * lead); _b.y += .8 + 4.4 * lead; f = 46 + (fov0 - 46) * smooth(len * .36, len * .9, t); r = side * .06 * (1 - w); sway = .12 * (1 - smooth(o.end - 1, o.end, T)); size = .28; }
    else [f, r, s1 = 2, s2 = 2.6, sway = 1, size = 1] = o.place(n, T, _a, _b); if (!c.space) { _a.y = Math.max(_a.y, W.heightAt(_a.x, _a.z) + 10); if (n !== 99) { if (n !== shot) { up = 0; while (up < 240 && hidden(_a, _b, up)) up += 12; } else if (up < 240 && hidden(_a, _b, up)) up += dt * 90; _a.y += up; } }
    if (n !== shot) { shot = n; rig.cut(_a, _b, f, r); if (o.follow) last.copy(o.follow()); o.enter?.(n, rig); if (n === 99) rig.hit(.35); } else if (o.follow && n !== 99) { const q = o.follow(); rig.p.add(_c.copy(q).sub(last)); rig.l.add(_c); last.copy(q); }
    if (n === 99) { rig.p.copy(_a); rig.l.copy(_b); rig.f = f; rig.r = r; } else rig.go(_a, _b, f, r, dt, s1, s2); if (!c.space) rig.p.y = Math.max(rig.p.y, W.heightAt(rig.p.x, rig.p.z) + 8); rig.put(k, dt, size, sway); if (!c.space) { const g = W.heightAt(k.position.x, k.position.z) + 6; if (k.position.y < g) { k.position.y = g; k.updateMatrixWorld(); } } if (T >= o.end && !done) finish(false);
  }
  const _c = new V();
  function finish(cut) {
    if (done) return; done = true; if (shot !== 99) home(); o.over?.(cut); muffle(false); p.crash = 0; p.yaw = yaw; p.pitch = p.roll = 0; p.vel.copy(h).multiplyScalar(p.st.speed); p.obj.visible = true; c.pmesh.visible = true; c.camQ.setFromEuler(_e.set(0, yaw, 0)); c.look.x = c.look.y = 0; c.slow = { t: 0, k: 1 }; if (cut) { lens.clear(); c.fade = 1; } if (c.focus === F) c.focus = null; c.onKill?.(false); const then = c.killing?.then; c.killing = null; c.hud.boss(null); then?.();
  }
  c.anims.push(dt => {
    if (done && c.fade > 0 && !c.cine) c.fade = Math.max(0, c.fade - dt * 2.4); const real = dt / Math.max(.05, rate);
    if (!done) { p.crash = 2; p.flipT = p.rollT = 0; p.boosting = 0; if (shot !== 99) { p.pos.copy(stay); p.obj.visible = false; p.vel.set(0, 0, 0); } else { const t = T - o.home, w = kick ? Math.exp(-(T - kick) * 2) * Math.sin((T - kick) * 9) * .42 : 0; p.pos.addScaledVector(h, 175 * dt); p.yaw = yaw; p.pitch = w * .12; p.roll = side * -.55 * (1 - smooth(.1, 1.7, t)) + w; p.obj.position.copy(p.pos); p.obj.rotation.set(p.pitch, yaw, p.roll); animate(p.obj, dt, -p.roll * .8, w, 1, 0); setThrust(p.obj, 1.25); p.vel.copy(h).multiplyScalar(175); } }
    return o.tick(T, dt, real, done) === true && done && !(c.fade > 0);
  });
  return { rig, kick() { kick = T; rig.hit(.7); lens.ca = .7; sfx('quake', .6); } };
}
