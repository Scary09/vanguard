// The scenes you see on every mission: the jump, the drop, the deck launch and the landing. Each one is a cut sequence.
// A few shots have several versions, so two trips in a row are not filmed the same way.
import * as THREE from 'three';
import { DECK } from './cities.js';
import { animate } from './rig.js';
import { Kit, box, cyl, cylZ, glowSprite, setThrust } from './models.js';
import { cine, engine, hush } from './audio.js';
import { wob, tremble } from './motion.js';
import { lens } from './post.js';

const V = THREE.Vector3, clamp = THREE.MathUtils.clamp, ease = t => t * t * (3 - 2 * t), R = () => Math.random() - .5, SPOT = new V(...DECK.spot), UP = new V(0, 1, 0), PPOS = new V(-4700, -1500, 1700);
const _a = new V(), _b = new V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), white = new THREE.Color('#fff');
export const T1 = 1.9, T2 = 4.3, T3 = 8.4, LATE = 1.5, DROP = 7, DECKGO = 3.1, LAND = 4.4; // charge, tunnel, arrival; then the lengths of the others
// where the frigates come out of the jump, [x, y, z]. One place each, for the biggest fleet there is, spread over the last picture of the arrival;
// no two share a lane or cross the carriers. After changing any of them: tools/dev/crowd.js
const FORM = [[417, -30, 153], [-66, 312, -18], [-290, 191, -391], [-250, -489, 306], [116, 16, 1050], [-162, 314, -186], [150, -490, 825], [-468, 494, 797], [-1112, 857, 2782], [-1730, 573, -202], [-2761, 355, 749], [-3354, -183, -130], [-1803, -1297, 837], [-581, -1011, 1352], [-2886, -1628, 610], [-974, 312, 1919], [-648, 324, 2651]].map(p => new V(...p));
let takeN = Math.random() * 6 | 0;
export const newTake = () => ++takeN;
// camera with a little life in it: slow drift from the operator, plus whatever the scene shakes loose
function shoot(H, x, y, z, lx, ly, lz, { roll = 0, hand = 1, k = 1 } = {}) {
  const c = H.camera, T = H.time; c.up.copy(UP); c.position.set(x + wob(T * .6, 1) * .5 * hand, y + wob(T * .5, 2) * .4 * hand, z); c.lookAt(lx + wob(T * .4, 3) * .5 * hand, ly + wob(T * .45, 4) * .4 * hand, lz); if (roll) c.rotateZ(roll); const n = H.shake * k; if (n > 0) tremble(c, T, Math.min(1.1, Math.sqrt(n) * .42), Math.min(9, .6 + n * 1.1)); // a tremor, not a jitter
}

/* ---------- light-speed jump ---------- */
export function warpStart(H, late) {
  H.ev = {}; H.wp = 0; H.fly = false; H.late = late; H.take = newTake(); if (late) { H.t = T2 - LATE; } H.tunnel.material.uniforms.uTravel.value = 0; H.shake = 0;
  for (const o of H.parked) o.userData.z0 = o.position.z; cine(late ? 'tunnel' : 'spool', late ? .8 : 1);
}
export function warp(H, dt, t) {
  const st = H.stars, S = st.material.uniforms.s, T = H.tunnel, u = T.material.uniforms, E = H.ev, once = (n, at, f) => { if (!E[n] && t >= at) { E[n] = 1; f(); } }, slide = z => { H.mother.position.z = z; for (const o of H.parked) o.position.z = o.userData.z0 + z; }, burn = k => { for (const f of H.mother.userData.flames) f.scale.z = f.userData.r * k * (.92 + Math.random() * .16); };
  H.shake = Math.max(0, H.shake - dt * 5);
  if (t < T1) { // 1: something big starting up. 2: ahead of the bow as the stars begin to run
    const q = t / T1; S.value = 14 + Math.max(0, q - .35) ** 3 * 14000; burn(2 + q * q * 13); H.shake = Math.max(H.shake, q * 2.2);
    if (t < .85) { const k = t / .85, v = H.take % 3; if (v === 0) shoot(H, 205 - k * 26, 26, 585 - k * 30, 18, 4, 372, { roll: .05 }); else if (v === 1) shoot(H, 24, 171 - k * 5, 186 - k * 14, 34, 92, -200, {}); else shoot(H, -188 + k * 18, -58 - k * 6, 566, 30, 6, 330, { roll: -.06 }); return 52 - k * 6; }
    const k = (t - .85) / (T1 - .85), g = Math.max(0, (k - .55) / .45); slide(-(g ** 3) * 760); shoot(H, 176, -34 + k * 10, -760, 6, 24, -300 - g ** 3 * 640, { roll: -.04 }); H.flash = Math.max(H.flash, clamp((k - .86) / .14, 0, 1) * .9); return 40 + k * 16 + g * 26;
  }
  if (t < T2) { // inside: first from the deck, then chasing the fleet
    if (H.wp < 1) { H.wp = 1; H.flash = .9; if (H.planet) H.planet.visible = false; H.rocks.visible = false; st.visible = H.sunGlow.visible = false; T.visible = H.core.visible = true; H.sun.color.set(H.next.sky[2]).lerp(white, .35); H.shake = 6; if (!H.late) { cine('jumpin'); cine('tunnel', .8); } lens.zoom = 1; lens.ca = 1; }
    const q = (t - T1) / (T2 - T1), rush = 1 + q * q * 1.8, w = H.time; u.uTime.value = w; u.uTravel.value += dt * 2700 * rush; u.uStretch.value = 1.2 + q * 2; u.uFade.value = 1; slide(-20 - 26 * Math.sin(w * 1.3)); burn(11 + q * 4); H.shake = Math.max(H.shake, .5 + q * q * 2.6);
    H.escort.forEach((o, i) => { const a = o.userData.at; o.position.set(a.x * .62 + Math.sin(w * 1.1 + i) * 16, a.y * .8 + Math.sin(w * 1.5 + i * 2) * 12, a.z * .5 - 40); o.rotation.z = Math.sin(w * 1.2 + i) * .07; for (const f of o.userData.flames) f.scale.z = f.userData.r0 * 9; });
    H.core.position.set(Math.sin(4.4 + w * .7) * 700, Math.cos(2.7 + w * .5) * 360, -3300); H.core.scale.setScalar(420 + q ** 5 * 8600); H.flash = Math.max(H.flash, clamp((q - .94) / .06, 0, 1));
    if (!H.late && q < .5) { const k = q * 2, z = H.mother.position.z; shoot(H, -34 + k * 12, 84 + k * 8, 150 + z, 4, 66, -700, { roll: Math.sin(w * .6) * .05 }); return 74 + k * 8; }
    const k = H.late ? q : (q - .5) * 2, side = H.take % 2 ? 1 : -1; shoot(H, side * (250 - k * 90) + Math.sin(w * .9) * 30, 150 + Math.sin(w * .7) * 24, 860 - k * 170, Math.sin(w * .7) * 60, 10, -900, { roll: side * .07 + Math.sin(w * .55) * .08 }); return 70 + k * 30;
  }
  if (H.wp < 2) { H.wp = 2; H.flash = 1; T.visible = H.core.visible = false; st.visible = H.sunGlow.visible = true; H.sun.color.set('#fff1dc'); H.arrive(H.next); H.shake = 9; hush(); cine('arrive'); lens.impact(H.mother.position, '#8fc8ff', true); lens.wave(_a.set(0, 20, -200), 1.3, 1.4); H.onPlace?.(H.next); for (const o of H.escort) o.rotation.z = 0; }
  // out of the light: the carrier brakes hard in front of you, then the rest of the fleet drops in around it
  const a = t - T2, q = Math.min(1, a / 1.2), e = 1 - (1 - q) ** 4, L = [...H.escort, H.sister].filter(o => o.visible); S.value = 14 + (1 - e) * 2400; slide(3400 * (1 - e)); burn(3 + (1 - e) * 14);
  L.forEach((o, i) => { const big = o === H.sister, at = 1.35 + i * Math.min(.23, 2.05 / L.length), /* a big fleet comes in faster, so everyone is there before the end */ g = clamp((a - at) / .55, 0, 1), k = 1 - (1 - g) ** 4, p = big ? o.userData.at : FORM[i % 17]; o.position.set(p.x, p.y, p.z + 6200 * (1 - k)); o.scale.z = 1 + (1 - k) * 7; for (const f of o.userData.flames) f.scale.z = f.userData.r0 * (3 + (1 - k) * 16); if (g > .5 && !E['in' + i]) { E['in' + i] = 1; H.fx.flash(_a.copy(p), big ? 1700 : 300, '#cfe6ff', .25); H.fx.ring(p, big ? 900 : 190, .7, '#8fc8ff'); cine('popin', big ? 1 : .5 + Math.random() * .25, clamp(p.x / -900, -.7, .7)); H.shake = Math.max(H.shake, big ? 7 : 3); lens.wave(p, big ? .9 : .4, .8); if (big) lens.ca = .6; } });
  H.wing.forEach((o, i) => { if (a < 3.4) { const j = Math.abs(i - (H.wing.length - 1) / 2); o.position.set(250 + (i - 2.5) * 40, 116 + j * 7, 1500 - a * 1250 + j * 46); o.rotation.set(0, 0, Math.sin(t * 3 + i) * .1); setThrust(o, 1.6); animate(o, dt, 0, 0, 1, 0); } }); once('fly', T2 + 1.35, () => cine('flyby', .9, .3));
  if (a < 1.3) { const k = ease(a / 1.3); shoot(H, 176 - k * 16, -46 + k * 12, -640 - k * 50, -40, 26, -230 + (1 - e) * 500, { roll: .05 }); return 58 - k * 10; }
  const k = ease(clamp((a - 1.3) / 2.8, 0, 1)); shoot(H, 640 + k * 60, 40 + k * 110, -640 + k * 20, -130 - k * 120, 10 - k * 30, 130, { hand: 3 }); H.look.set(-270, -20, 160);
  if (t >= T3) { slide(0); for (const o of L) { o.scale.z = 1; o.position.copy(o.userData.at); for (const f of o.userData.flames) f.scale.z = f.userData.r0 * 3.4; } H.mode = 'wide'; H.t = 0; H.shake = 0; H.camPos.copy(H.camera.position); H.done(); } return 52 - k * 6;
}

// burning air wrapped around the ship: bright at the nose, torn into streaks behind it
function plasma() {
  const g = new THREE.CylinderGeometry(1, 1, 1, 40, 24, true); g.rotateX(Math.PI / 2); g.translate(0, 0, .5);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } },
    vertexShader: 'varying float z,a,f;void main(){vec3 p=position;z=p.z;a=atan(p.y,p.x);float r=pow(z,.42);vec3 n=normalize(normalMatrix*vec3(p.xy,-.45*(1.-z)));p.xy*=r;vec4 v=modelViewMatrix*vec4(p,1.);f=abs(dot(n,normalize(v.xyz)));gl_Position=projectionMatrix*v;}',
    fragmentShader: 'varying float z,a,f;uniform float t,k;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}void main(){float w=abs(a)*7.;float s=n(vec2(w,z*5.-t*17.))*.65+n(vec2(w*2.6,z*11.-t*31.))*.35;float e=pow(1.-f,1.4),d=1.-z;float b=smoothstep(.4,.8,s)*d+pow(d,5.)*.7;vec3 c=mix(vec3(1.,.26,.05),vec3(1.,.82,.5),clamp(d*d*d+s*.25,0.,1.));gl_FragColor=vec4(c*b*(.3+e)*k*1.8,1.);}' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.position.set(0, .2, -10.5); o.scale.set(9, 5, 30); return o;
}

/* ---------- the drop: doors open, the cradle lowers you through, lets go, engines, fire ---------- */
const BAY = new V(0, -88, -40), LOW = 33, OUT = 1.05, DOWN = 2.35, FREE = 2.55, IGN = 3.35; // where the ship hangs, how far it is lowered, and when: doors open, cradle down, let go, engines
// a ram out of the bay roof with four arms that grip the back of the ship
function cradle() {
  const g = new THREE.Group(), k = new Kit(.12, 2), D = '#292a2b', H = '#6d6e6a', Y = '#c8a24a'; k.add(box(2.2, 60, 2.2), H, { p: [0, 31.4, 0] }).add(box(3.4, 2, 9), D, { p: [0, 1.5, 0] }).add(box(3.8, .5, 2), Y, { p: [0, 1.9, -3] }).add(box(3.8, .5, 2), Y, { p: [0, 1.9, 3] }).add(box(1.4, .5, 5), '#17181a', { p: [0, .3, 0] }).add(box(.5, .5, 1), '#ffb45c', { p: [0, 2.7, -4], glow: true });
  for (const s of [-1, 1]) k.add(cyl(.35, .35, 60, 6), D, { p: [s * 1.9, 32, 0] }); g.add(k.build()); g.arms = [];
  for (const s of [-1, 1]) for (const z of [-3, 3]) { const a = new Kit(.12, 2); a.add(cylZ(.55, .55, 1.4, 8), H, { p: [0, 0, 0] }).add(box(.7, 2.6, .8), D, { p: [s * .5, -1.1, 0], r: [0, 0, s * .42] }).add(box(1.5, .6, 1.1), Y, { p: [s * .5, -2.2, 0] }); const m = a.build(); m.position.set(s * 1.8, 1.5, z); m.userData.s = s; g.add(m); g.arms.push(m); } return g;
}
const doors = (H, k) => { for (const [n, s] of [['bayL', 1], ['bayR', -1]]) { const d = H.mother.getObjectByName(n); if (d) d.rotation.z = -s * k * 1.66; } };
export function dropStart(H) {
  const s = H.ship; H.vel = new V(); H.ev = {}; H.take = newTake(); H.shake = 0; s.rotation.set(0, 0, 0); s.position.copy(BAY); for (const o of H.parked) o.visible = o === s; H.plasma ||= plasma(); s.add(H.plasma); H.plasma.visible = false; setThrust(s, 0);
  if (!H.cradle) { H.cradle = cradle(); for (const x of [-14, 14]) { const q = glowSprite('#ffcf8a', 26, .5); q.position.set(x, -80, -40); (H.bayGlow ||= new THREE.Group()).add(q); } } H.space.add(H.cradle, H.bayGlow);
  // find the top of this ship's back, so the pads rest on it whatever ship it is
  s.updateMatrixWorld(true); let top = -99; const ray = new THREE.Raycaster(); ray.camera = H.camera; for (const z of [-2, 0, 2]) { ray.set(_a.set(.9, BAY.y + 30, BAY.z + z), _b.set(0, -1, 0)); const h = ray.intersectObject(s, true).find(h => h.object.visible && h.object.material?.blending !== THREE.AdditiveBlending && h.object.type === 'Mesh'); if (h) top = Math.max(top, h.point.y - BAY.y); } H.grip = top > -90 ? top : 1.6; doors(H, 0); cine('hum', .6);
}
const dropEnd = H => { doors(H, 0); H.cradle.removeFromParent(); H.bayGlow.removeFromParent(); H.plasma.removeFromParent(); for (const o of H.parked) o.visible = true; };
export function drop(H, dt, t) {
  const s = H.ship, E = H.ev, once = (n, at, f) => { if (!E[n] && t >= at) { E[n] = 1; f(); } }, side = H.take % 2 ? 1 : -1, P = s.position, C = H.cradle; H.shake = Math.max(0, H.shake - dt * 1.6);
  once('doors', .1, () => { cine('release', .7); H.shake = .35; for (const z of [-66, -40, -14]) for (const x of [-6, 6]) H.fx.puff(_a.set(x, -104, z), 7, '#7d8a94', 1.3, .16); }); once('stop', OUT, () => { H.shake = .3; });
  once('free', FREE, () => { cine('release'); H.shake = .6; for (const x of [-2.4, 2.4]) for (const z of [-3, 3]) H.fx.sparks(_a.set(x, P.y + H.grip, P.z + z), 7, '#ffd9a0', 14, .8); }); once('ign', IGN, () => { cine('ignite'); engine(true, 1); H.shake = 1.4; lens.wave(P, .7, .7); lens.zoom = .7; lens.ca = .8; lens.at.copy(P); H.fx.flash(_a.set(0, 0, 8).applyQuaternion(s.quaternion).add(P), 30, '#bfe6ff', .25); }); once('by', IGN + .5, () => cine('flyby', .7, side * -.4)); once('fire', 5.1, () => cine('entry')); once('hit', 5.75, () => { lens.at.copy(P); lens.zoom = 1; lens.ca = .9; lens.wave(P, .8, .9); H.shake = 1.8; });
  const open = ease(clamp((t - .12) / (OUT - .12), 0, 1)); doors(H, open - Math.sin(clamp((t - OUT) / .5, 0, 1) * Math.PI) * .03); for (const q of H.bayGlow.children) q.material.opacity = .15 + open * .4;
  const low = ease(clamp((t - .8) / (DOWN - .8), 0, 1)); C.position.set(BAY.x, BAY.y - LOW * low + H.grip, BAY.z); const rel = ease(clamp((t - FREE) / .22, 0, 1)), up = ease(clamp((t - FREE - .5) / 1.4, 0, 1)); C.position.y += up * LOW; for (const a of C.arms) a.rotation.z = a.userData.s * rel * .95;
  if (t < FREE) { P.set(BAY.x, BAY.y - LOW * low, BAY.z); s.rotation.set(0, 0, 0); H.q0 = null; } // held
  else {
    const f = t - FREE, g = clamp((t - IGN) / 1.9, 0, 1); if (t < IGN) { H.vel.y -= 40 * dt; s.rotation.set(-.13 * ease(clamp(f / .8, 0, 1)), 0, side * .06 * Math.sin(f * 2.4)); } // it falls, nose first
    else { // the engines catch it, and it leans into one long turn towards the world below
      if (!H.q0) { H.q0 = s.quaternion.clone(); _a.copy(PPOS).add(_b.set(900, 700, 300)).sub(P); _m.lookAt(_b.set(0, 0, 0), _a, UP); H.q1 = new THREE.Quaternion().setFromRotationMatrix(_m); } s.quaternion.copy(H.q0).slerp(H.q1, ease(g)); s.rotateZ(Math.sin(ease(g) * Math.PI) * .85);
      const v = 26 + ease(clamp((t - IGN) / 3.2, 0, 1)) * 1500; H.fall ??= H.vel.y; _a.set(0, 0, -1).applyQuaternion(s.quaternion).multiplyScalar(v * ease(clamp((t - IGN) / .7, 0, 1))); H.vel.copy(_a); H.vel.y += H.fall * (1 - ease(clamp((t - IGN) / 1.3, 0, 1))); }
    P.addScaledVector(H.vel, dt);
  }
  if (t < IGN) H.fall = null; const turn = t > IGN ? Math.sin(clamp((t - IGN) / 1.9, 0, 1) * Math.PI) : 0; animate(s, dt, -turn, t > IGN ? -turn * .4 : 0, t > IGN ? 1 : 0, t > FREE && t < IGN ? .6 : 0); setThrust(s, t > IGN ? Math.min(1.6, .5 + (t - IGN) * 1.6) : t > FREE ? .12 : 0);
  H.heat = clamp((t - 5.2) / 1.2, 0, 1); if (t > DROP - .5) H.flash = Math.min(1, (t - DROP + .5) / .45); if (H.heat > 0) { H.shake = Math.max(H.shake, H.heat * 1.3); H.plasma.visible = true; const u = H.plasma.material.uniforms; u.t.value = t; u.k.value = H.heat * (.85 + Math.random() * .3); }
  let fov; const at = (x, y, z) => _a.set(x, y, z).applyQuaternion(s.quaternion).add(P);
  if (t < 1.2) { const k = t / 1.2; shoot(H, side * (30 - k * 5), -133 + k * 3, -104 + k * 5, 0, -98, -42, { hand: .4 }); fov = 50 - k * 4; } // under the belly: the doors swing down and the light comes out
  else if (t < DOWN - .05) { const k = (t - 1.2) / (DOWN - 1.25); shoot(H, side * (15 - k * 2), P.y + 3.6 - k * 5.4, BAY.z - 17 + k * 3, 0, P.y + 1.2, BAY.z, { hand: .15, k: .3 }); fov = 46; } // riding down with it, past the edge of the hull
  else if (t < IGN + .45) { const k = (t - DOWN + .05) / (IGN + .5 - DOWN); shoot(H, side * (15 - k * 2), -131 - k * 13, -69 + k * 5, P.x * .8, P.y + 2.4 - k * 1.6, P.z, { hand: .4, k: .5 }); fov = 50; } // from below: let go, falling, engines
  else if (t < 5.1) { const k = ease((t - IGN - .45) / (5.1 - IGN - .45)); at(side * (15 - k * 4), 3.5 + k * 1.5, 6 + k * 13); const x = _a.x, y = _a.y, z = _a.z; at(0, .6, -4 - k * 8); shoot(H, x, y, z, _a.x, _a.y, _a.z, { hand: .25, k: .3 }); fov = 50 + k * 4; } // beside it through the turn, sliding in behind
  else { const k = clamp((t - 5.1) / 1.9, 0, 1); at(side * (11 - ease(k) * 11), 5 - k, 19 + k * 4); const x = _a.x, y = _a.y, z = _a.z; at(0, 1.4, -12 - k * 18); shoot(H, x, y, z, _a.x, _a.y, _a.z, { hand: .2, k: .7 }); fov = 54 + H.heat * 24; } // straight down into it
  if (t > DROP) { H.flash = 1; H.shake = 0; H.mode = 'idle'; dropEnd(H); H.done(); } return fov;
}

/* ---------- deck launch ---------- */
export function launchStart(H) { const s = H.ship; H.vel = new V(); H.ev = {}; H.take = newTake(); H.shake = 0; s.rotation.set(0, 0, 0); s.position.copy(s.userData.home); cine('hum', .5); }
export function launch(H, dt, t) {
  const s = H.ship, E = H.ev, h = s.userData.home, once = (n, at, f) => { if (!E[n] && t >= at) { E[n] = 1; f(); } }, side = H.take % 2 ? 1 : -1, go = 1.95, on = t > .35; H.shake = Math.max(0, H.shake - dt * 1.2);
  once('ign', .35, () => { cine('ignite'); engine(true, 1); H.shake = .8; lens.wave(_a.copy(h).add(_b.set(0, 0, 8)), .35, .5); H.fx.flash(_a.copy(h).add(_b.set(0, 0, 8)), 30, '#bfe6ff', .2); }); once('go', go, () => { cine('catapult'); H.shake = 1.6; lens.at.copy(s.position); lens.zoom = 1; lens.ca = .9; lens.wave(s.position, .6, .6); }); once('by', 2.12, () => cine('flyby', .9, side * .5));
  if (t > go) { H.vel.z -= 620 * dt; H.vel.y += t > go + .55 ? 40 * dt : 0; } s.position.addScaledVector(H.vel, dt); if (on && t < go) { s.position.x = h.x + R() * .08; s.position.y = h.y - .25; } s.rotation.x = t > go + .55 ? Math.min(.16, (t - go - .55) * .5) : 0;
  animate(s, dt, 0, 0, on ? 1 : 0, on && t < go ? .6 : 0); setThrust(s, on ? 1.7 : .15); if (on) for (const x of [-4, 4]) H.fx.trail(_a.set(x + R() * 2, h.y - 1.6, Math.min(h.z + 60, s.position.z + 10 + Math.random() * 18)), t > go ? '#ffd9a0' : '#ffb060', 3 + Math.random() * 3, .25);
  let fov; if (t < .95) { const k = t / .95; shoot(H, side * (11 - k * 2), h.y + 2.6, h.z - 11 + k * 5, 0, h.y + .4, h.z - 1, { hand: .15, k: .1 }); fov = 38; } // close on the canopy while the engines light behind it
  else if (t < 2.2) { const k = (t - .95) / 1.25; shoot(H, side * (6.5 - k * 1.5), h.y + 1.6, h.z + 25 + k * 2, 0, h.y + 2, h.z - 60, { hand: .15, k: .5 }); fov = 50 + k * 12; } // behind, in the exhaust
  else { shoot(H, side * 10, h.y + .6, h.z - 92, s.position.x, s.position.y + .5, s.position.z, { hand: .2, k: .6 }); fov = 46; } // it goes past
  if (t > DECKGO - .4) H.flash = Math.min(1, (t - DECKGO + .4) / .4); if (t > DECKGO) { H.flash = 1; H.shake = 0; H.mode = 'idle'; H.done(); } return fov;
}

