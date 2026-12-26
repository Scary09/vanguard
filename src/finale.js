// The last fight: Tyrant's shield comes back through the hole Halberd left, and Miller closes the argument.
import * as THREE from 'three';
import { glowSprite, setThrust } from './models.js';
import { BEFORE, MILLER } from './story.js';
import { clearSubs, scene as subScene } from './subs.js';
import { holdMusic } from './music.js';
import { save, persist } from './save.js';
import { lens } from './post.js';
import { Op } from './motion.js';
import { sfx, cine, muffle } from './audio.js';
const V = THREE.Vector3, Y = new V(0, 1, 0), clamp = THREE.MathUtils.clamp, rand = (a, b) => a + Math.random() * (b - a), _a = new V(), _b = new V(), _m = new THREE.Matrix4();
const HOLE = new V(64, 4, -690), OUT = new V(.62, .1, -1).normalize();

// the wound in the bow: torn plates around something still burning
export function addScar(obj) {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: '#17120f', roughness: .9, metalness: .4 }), edge = new THREE.MeshStandardMaterial({ color: '#3a2418', roughness: .7, metalness: .6, emissive: '#ff4a10', emissiveIntensity: .35 }), box = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = 10 + (i * 7 % 5), m = new THREE.Mesh(box, i % 3 ? dark : edge); m.scale.set(3 + i * 5 % 4, 2, 11 + i * 3 % 9); m.position.set(Math.cos(a) * r, Math.sin(a) * r, (i % 4) * -1.5); m.rotation.set(Math.sin(a) * .7, -Math.cos(a) * .7, a); g.add(m); }
  const pit = new THREE.Mesh(new THREE.CircleGeometry(10, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff5a18').multiplyScalar(1.3), side: THREE.DoubleSide })); pit.position.z = 3; const glow = glowSprite('#ff6a2a', 46, .75); g.add(pit, glow); g.position.copy(HOLE); g.scale.setScalar(2.2); g.rotation.y = Math.atan2(-OUT.x, -OUT.z); obj.add(g); return { g, pit, glow };
}

export function finale(c) {
  const B = c.boss, cap = B.cap, e = B.reactor, live = () => c.phase === 'play' && c.boss === B; B.phase = 2; B.hold = true; e.invuln = true; B.shield.visible = true; if (save.miller) c.panic([['Bridge', 'His shield is back up-', 0]]); sfx('alarm'); if (B.scar) { B.scar.pit.material.color.set('#b45aff').multiplyScalar(1.6); B.scar.glow.material.color.set('#b45aff'); B.scar.glow.scale.setScalar(110); }
  const again = !!save.miller; if (!again) clearSubs(); if (!again) for (const l of BEFORE) c.radio(...l); const wait = () => { if (!live()) return; if (c.p.land > 0 || !c.p.alive || c.focus) return c.after(.5, wait); act(); }; c.after(again ? 4 : 13.5, wait);
  function act() {
    const w = c.ents.find(o => o.mate && o.alive) || c.wingman(0), m = { obj: w.obj, pos: w.pos.clone(), fwd: new V(0, 0, -1) }, stay = c.p.pos.clone(); w.alive = false; let shot = 'bow', t = 0, T = 0, D = 1000, hit = -1, over = false; const hole = new V(), out = new V(), side = new V();
    c.ray = null; B.beamT = B.volT = B.shellT = 999; const guns = c.caps.map(k => [k, k.heavy]); for (const k of c.caps) k.heavy = 0; const rearm = () => { for (const [k, h] of guns) k.heavy = h; B.beamT = 9; B.volT = 7; B.shellT = 4; }; for (const x of c.missiles) if (x.foe) x.life = 0; for (const o of c.ents) if (o.fighter && o.team === 'e') o.flee = 8;
    c.hud.boss('TYRANT'); const op = new Op(); lens.film = true; const F = c.focus = { t: 0, d: 1e9, f: m, cam };
    const lines = again ? MILLER.slice(MILLER.findIndex(l => l[1] === 'run') - 1) : MILLER;
    subScene(lines, null, k => { if (over || !live()) return; shot = k; T = 0;
      if (k === 'run') { cine('ignite', .9); holdMusic('mute'); } if (k === 'back') { over = true; lens.film = false; rearm(); if (c.focus === F) c.focus = null; c.hud.boss(null); muffle(false); holdMusic(false); B.hold = false; e.invuln = false; e.hp = Math.min(e.hp, e.max * .34); B.shield.visible = false; save.miller = true; persist(); }
      if (k === 'hit') { hit = 0; m.obj.visible = false; muffle(false); cine('thump', 1); c.shake = 1.4; lens.impact(hole, '#ff5a1c'); lens.wave(hole, 1.4, 1.5); c.slow = { t: 1.3, k: .3 }; c.fx.flash(hole, 700, '#fff0dc', .35); c.fx.blast(hole, 2.4); for (let i = 0; i < 10; i++) c.after(.35 + i * .16, () => { _a.set(rand(-40, 40), 84, -620 + i * 120).applyAxisAngle(Y, cap.yaw).add(cap.pos); c.fx.explode(_a, rand(3, 6)); }); if (B.scar) { B.scar.pit.material.color.set('#1a0d08'); B.scar.glow.visible = false; } } });
    c.anims.push(dt => {
      if (over) { c.scene.remove(m.obj); return true; } if (!live()) { lens.film = false; muffle(false); holdMusic(false); c.focus = null; return true; } t += dt; T += dt; c.p.pos.copy(stay); hole.copy(HOLE).multiplyScalar(cap.obj.scale.x).applyAxisAngle(Y, cap.yaw).add(cap.pos); out.copy(OUT).applyAxisAngle(Y, cap.yaw); side.set(-out.z, 0, out.x).normalize();
      if (hit >= 0) { hit += dt; B.shield.visible = hit < 1.1 && Math.sin(hit * 34) > 0; return false; }
      D = shot === 'run' ? 900 * (1 - clamp(T / 7.1, 0, 1) ** 1.7) : 1000 - Math.min(100, t * 9); if (shot === 'run' && T > 4.9) muffle(true);
      m.pos.copy(hole).addScaledVector(out, D + 4).addScaledVector(Y, Math.sin(clamp(D / 900, 0, 1) * 3.14) * 40).addScaledVector(side, Math.sin(clamp(D / 900, 0, 1) * 3.14) * 60); m.fwd.copy(hole).sub(m.pos).normalize(); m.obj.position.copy(m.pos); m.obj.quaternion.setFromRotationMatrix(_m.lookAt(_a.set(0, 0, 0), m.fwd, Y)); m.obj.rotateZ(Math.sin(t * 1.3) * .12); setThrust(m.obj, shot === 'run' ? 1.7 : .8); return false;
    });
    function cam(k, dt) {
      let fov = 40; if (hit >= 0) { k.position.copy(hole).addScaledVector(out, 620).addScaledVector(side, 640 - hit * 12); k.position.y += 230; _b.copy(hole).lerp(cap.pos, .45); fov = 46; }
      else if (shot === 'run') { k.position.copy(m.pos).addScaledVector(m.fwd, -20).addScaledVector(Y, 4.4); _b.copy(hole); fov = 46 + clamp(T / 7, 0, 1) * 22; }
      else if (shot === 'close') { k.position.copy(m.pos).addScaledVector(m.fwd, 19 - T * .5).addScaledVector(side, 13).addScaledVector(Y, 2.4); _b.copy(m.pos); fov = 36; }
      else { k.position.copy(hole).addScaledVector(out, 300 - T * 6).addScaledVector(side, 170); k.position.y += 46; _b.copy(hole); }
      k.up.set(0, 1, 0); k.lookAt(_b); fov = op.hold(k, fov, dt, hit >= 0 ? 2 : shot === 'bow' ? .8 : .12, Math.min(1.1, c.shake), hit >= 0 ? 16 : 3); if (Math.abs(k.fov - fov) > .05) { k.fov = fov; k.updateProjectionMatrix(); } k.updateMatrixWorld();
    }
  }
}
